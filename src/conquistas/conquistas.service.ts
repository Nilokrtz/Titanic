import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { tipo_perfil, tipo_regra_conquista } from '../generated/prisma/client.js';
import { CreateConquistaDto } from './dto/create-conquista.dto.js';
import { UpdateConquistaDto } from './dto/update-conquista.dto.js';
import { FindConquistasQueryDto } from './dto/find-conquistas-query.dto.js';
import { ConquistasRepository } from './conquista.repository.js';

@Injectable()
export class ConquistasService {
  constructor(private readonly repository: ConquistasRepository) {}

  private async validarRegra(tipoRegra: tipo_regra_conquista, salaId?: number | null) {
    if (tipoRegra === tipo_regra_conquista.VENCER_SALA && !salaId) {
      throw new BadRequestException(
        'Para conquistas do tipo VENCER_SALA é obrigatório informar sala_id.',
      );
    }

    if (salaId !== undefined && salaId !== null) {
      const sala = await this.repository.buscarSalaPorId(salaId);
      if (!sala) {
        throw new NotFoundException(`Sala de desafio com ID ${salaId} não encontrada.`);
      }
    }
  }

  async create(dados: CreateConquistaDto) {
    const conquistaExiste = await this.repository.buscarPorNome(dados.nome);
    if (conquistaExiste) {
      throw new BadRequestException(`Conquista com nome ${dados.nome} já existe.`);
    }

    const tipoRegra = dados.tipo_regra ?? tipo_regra_conquista.VENCER_QUANTIDADE_SALAS;
    await this.validarRegra(tipoRegra, dados.sala_id);

    return await this.repository.criar(dados);
  }

  async findAll(query: FindConquistasQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const { dados, total } = await this.repository.listarComPaginacao(query);
    const totalPaginas = Math.ceil(total / limit);
    return {
      dados,
      total,
      page,
      limit,
      totalPaginas,
    };
  }

  async findOne(id: number) {
    const conquista = await this.repository.buscarPorId(id);
    if (!conquista) {
      throw new NotFoundException(`Conquista com ID ${id} não encontrada.`);
    }
    return conquista;
  }

  async update(id: number, updateConquistaDto: UpdateConquistaDto) {
    const conquista = await this.findOne(id);

    if (updateConquistaDto.nome !== undefined) {
      const existente = await this.repository.buscarPorNome(updateConquistaDto.nome);
      if (existente && existente.id !== id) {
        throw new BadRequestException(`Conquista com nome ${updateConquistaDto.nome} já existe.`);
      }
    }

    const tipoRegra = updateConquistaDto.tipo_regra ?? conquista.tipo_regra;
    const salaId =
      updateConquistaDto.sala_id !== undefined ? updateConquistaDto.sala_id : conquista.sala_id;
    await this.validarRegra(tipoRegra, salaId);

    return await this.repository.atualizar(id, updateConquistaDto);
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.repository.remover(id);
  }

  async verificarProgresso(personagemId: number, usuarioId: number) {
    const dados = await this.repository.buscarProgressoPersonagem(personagemId);

    if (!dados.personagem) {
      throw new NotFoundException(`Personagem com ID ${personagemId} não encontrado.`);
    }

    const personagem = dados.personagem;

    if (personagem.usuario_id !== usuarioId) {
      const usuario = await this.repository.buscarUsuarioComPerfil(usuarioId);
      const perfil = usuario?.perfis?.nome;
      const temAcessoPrivilegiado =
        perfil === tipo_perfil.ADMIN_PROFESSOR || perfil === tipo_perfil.MONITOR;

      if (!temAcessoPrivilegiado) {
        throw new ForbiddenException('Você não tem permissão para consultar o progresso deste personagem.');
      }
    }

    const conquistas = dados.todasConquistas;
    const tentativas = dados.tentativas;

    let totalErros = 0;
    const salasVencidasIds = new Set<number>();

    for (const tentativa of tentativas) {
      if (tentativa.erros) {
        totalErros += tentativa.erros;
      }

      if (tentativa.status === 'VITORIA' && tentativa.sala_id !== null) {
        salasVencidasIds.add(tentativa.sala_id);
      }
    }

    const ultimaSalaId =
      dados.todasSalas.length > 0 ? dados.todasSalas[dados.todasSalas.length - 1].id : null;

    const resultado = conquistas.map((conquista) => {
      let progresso = false;

      switch (conquista.tipo_regra) {
        case tipo_regra_conquista.VENCER_SALA:
          progresso = conquista.sala_id !== null && salasVencidasIds.has(conquista.sala_id);
          break;
        case tipo_regra_conquista.VENCER_ULTIMA_SALA: {
          const salaAlvoId = conquista.sala_id ?? ultimaSalaId;
          progresso = salaAlvoId !== null && salasVencidasIds.has(salaAlvoId);
          break;
        }
        case tipo_regra_conquista.ZERO_ERROS: {
          const salaAlvoId = conquista.sala_id ?? ultimaSalaId;
          progresso = salaAlvoId !== null && salasVencidasIds.has(salaAlvoId) && totalErros === 0;
          break;
        }
        case tipo_regra_conquista.ACUMULAR_MOEDAS:
          progresso = (personagem.moedas ?? 0) >= conquista.meta_valor;
          break;
        case tipo_regra_conquista.VENCER_QUANTIDADE_SALAS:
          progresso = salasVencidasIds.size >= conquista.meta_valor;
          break;
      }

      return {
        id: conquista.id,
        nome: conquista.nome,
        descricao: conquista.descricao,
        recompensa: conquista.recompensa,
        tipo_regra: conquista.tipo_regra,
        meta_valor: conquista.meta_valor,
        sala_id: conquista.sala_id,
        progresso,
        status: progresso ? 'DESBLOQUEADA' : 'BLOQUEADA',
      };
    });

    return {
      personagem: personagem.nome,
      moedas_atual: personagem.moedas ?? 0,
      total_erros: totalErros,
      salas_vencidas: salasVencidasIds.size,
      conquistas: resultado,
    };
  }
}
