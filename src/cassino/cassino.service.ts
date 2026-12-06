import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { CreateCassinoDto } from './dto/create-cassino.dto.js';
import { UpdateCassinoDto } from './dto/update-cassino.dto.js';
import { FindCassinoQueryDto } from './dto/find-cassino-query.dto.js';
import { ApostarCassinoDto } from './dto/apostar-cassino.dto.js';
import { CassinoRepository } from './cassino.repository.js';

@Injectable()
export class CassinoService {
  constructor(private readonly repository: CassinoRepository) {}

  private validarRegraMultiplicador(tipoRecompensa: string, valorRecompensa?: number) {
    if (tipoRecompensa === 'MULTIPLICADOR' && (valorRecompensa ?? 0) < 1) {
      throw new BadRequestException(
        'Para recompensas do tipo MULTIPLICADOR, valor_recompensa deve ser no mínimo 1.',
      );
    }
  }

  async create(dados: CreateCassinoDto) {
    const opcaoExiste = await this.repository.buscarPorNome(dados.nome);
    if (opcaoExiste) {
      throw new BadRequestException(`Opção '${dados.nome}' já existe.`);
    }
    this.validarRegraMultiplicador(dados.tipo_recompensa, dados.valor_recompensa);
    return await this.repository.criar(dados);
  }

  async findAll(query: FindCassinoQueryDto) {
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
    const opcao = await this.repository.buscarPorId(id);
    if (!opcao) {
      throw new NotFoundException(`Opção com ID ${id} não encontrada.`);
    }
    return opcao;
  }

  async update(id: number, updateCassinoDto: UpdateCassinoDto) {
    const atual = await this.findOne(id);
    if (updateCassinoDto.nome !== undefined) {
      const opcaoComMesmoNome = await this.repository.buscarPorNome(updateCassinoDto.nome);
      if (opcaoComMesmoNome && opcaoComMesmoNome.id !== id) {
        throw new BadRequestException(`A opção com o nome "${updateCassinoDto.nome}" já existe.`);
      }
    }

    const tipoEfetivo = updateCassinoDto.tipo_recompensa ?? atual.tipo_recompensa;
    const valorEfetivo = updateCassinoDto.valor_recompensa ?? atual.valor_recompensa;
    this.validarRegraMultiplicador(tipoEfetivo, valorEfetivo);

    return await this.repository.atualizar(id, updateCassinoDto);
  }

  async remove(id: number) {
    await this.findOne(id);
    return await this.repository.remover(id);
  }

  sortearOpcaoPorPeso<T extends { chance_porcentagem: number }>(opcoes: T[]) {
    const somaPorcentagens = opcoes.reduce((soma, opcao) => soma + opcao.chance_porcentagem, 0);
    const numeroSorteado = Math.floor(Math.random() * somaPorcentagens) + 1;

    let acumulado = 0;
    let opcaoSorteada = opcoes[0];

    for (const opcao of opcoes) {
      acumulado += opcao.chance_porcentagem;
      if (numeroSorteado <= acumulado) {
        opcaoSorteada = opcao;
        break;
      }
    }

    return { opcaoSorteada, numeroSorteado };
  }

  async apostar(personagemId: number, usuarioId: number, apostarDto?: ApostarCassinoDto) {
    if (apostarDto?.valor_aposta !== undefined && apostarDto.valor_aposta !== 20) {
      throw new BadRequestException('O valor da aposta no cassino é fixo em 20 moedas.');
    }

    const valorAposta = 20;

    return this.repository.executarApostaTransacao(personagemId, usuarioId, valorAposta, (opcoes) =>
      this.sortearOpcaoPorPeso(opcoes),
    );
  }
}
