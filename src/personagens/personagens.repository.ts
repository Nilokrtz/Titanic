import { Injectable } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePersonagenDto } from './dto/create-personagen.dto.js';
import { ListarPersonagensDto } from './dto/listar-personagens.dto.js';
import { ListarPersonagensMeDto } from './dto/listar-personagens-me.dto.js';
import { RankingXpQueryDto } from './dto/ranking-xp-query.dto.js';
import { ListarTentativasPersonagemDto } from './dto/listar-tentativas-personagem.dto.js';


@Injectable()
export class PersonagensRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listarTentativas(personagemId: number, filtros: ListarTentativasPersonagemDto) {
    const where: Prisma.tentativas_salaWhereInput = {
      personagem_id: personagemId,
      sala_id: filtros.sala_id,
      status: filtros.status,
    };
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;
    const [items, total] = await Promise.all([
      this.prisma.tentativas_sala.findMany({
        where,
        include: { salas_desafio: true },
        orderBy: [{ iniciado_em: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.tentativas_sala.count({ where }),
    ]);
    return { items, page, limit, total };
  }

  async buscarUsuarioPorId(usuarioId: number) {
    return this.prisma.usuarios.findUnique({
      where: { id: usuarioId },
    });
  }

  async buscarPerfilDoUsuario(usuarioId: number) {
    return this.prisma.usuarios.findUnique({
      where: { id: usuarioId },
      select: {
        excluido_em: true,
        perfis: { select: { nome: true } },
      },
    });
  }

  async buscarEspecializacaoPorId(especializacaoId: number) {
    return this.prisma.especializacoes.findUnique({
      where: { id: especializacaoId },
    });
  }

  async buscarRankInicial() {
    return this.prisma.ranks.findUnique({
      where: { nome: 'Estagiário' },
    });
  }

  async buscarPersonagemPorUsuarioId(usuarioId: number) {
    return this.prisma.personagens.findUnique({
      where: { usuario_id: usuarioId },
    });
  }

  async buscarPersonagemPorNome(nome: string) {
    return this.prisma.personagens.findUnique({
      where: { nome },
    });
  }

  async buscarPersonagemPorId(id: number) {
    return this.prisma.personagens.findUnique({
      where: { id },
      select: {
        id: true,
        nome: true,
        usuario_id: true,
        especializacao_id: true,
        rank_id: true,
        xp_atual: true,
        vida_maxima: true,
        vida_atual: true,
        moedas: true,
      },
    });
  }

  async criar(personagem: CreatePersonagenDto, usuarioId: number, rankId: number) {
    return this.prisma.personagens.create({
      data: {
        nome: personagem.nome,
        especializacao_id: personagem.especializacao_id,
        usuario_id: usuarioId,
        rank_id: rankId,
        moedas: 0,
      },
      include: {
        especializacoes: true,
        ranks: true,
      },
    });
  }

  async listar(filtros: ListarPersonagensDto) {
    const condicoes: Prisma.personagensWhereInput = {};

    if (filtros.nome) {
      condicoes.nome = { contains: filtros.nome, mode: 'insensitive' };
    }

    if (filtros.especializacao_id) {
      condicoes.especializacao_id = filtros.especializacao_id;
    }

    const total = await this.prisma.personagens.count({ where: condicoes });
    const personagens = await this.prisma.personagens.findMany({
      where: condicoes,
      select: {
        id: true,
        nome: true,
        usuario_id: true,
        especializacao_id: true,
        rank_id: true,
        xp_atual: true,
        vida_maxima: true,
        vida_atual: true,
        moedas: true,
      },
      orderBy: { id: 'asc' },
      skip: (filtros.page - 1) * filtros.limit,
      take: filtros.limit,
    });

    return {
      items: personagens,
      page: filtros.page,
      limit: filtros.limit,
      total,
    };
  }

  async listarMe(
    usuarioId: number,
    filtros: ListarPersonagensMeDto,
  ) {
    const condicoes: Prisma.personagensWhereInput = {
      usuario_id: usuarioId,
    };

    if (filtros.nome) {
      condicoes.nome = {
        contains: filtros.nome,
        mode: 'insensitive',
      };
    }

    if (filtros.especializacao_id !== undefined) {
      condicoes.especializacao_id = filtros.especializacao_id;
    }

    const total = await this.prisma.personagens.count({
      where: condicoes,
    });

    const personagens = await this.prisma.personagens.findMany({
      where: condicoes,
      select: {
        id: true,
        nome: true,
        usuario_id: true,
        especializacao_id: true,
        rank_id: true,
        xp_atual: true,
        vida_maxima: true,
        vida_atual: true,
        moedas: true,
      },
      orderBy: { id: 'asc' },
      skip: (filtros.page - 1) * filtros.limit,
      take: filtros.limit,
    });

    return {
      items: personagens,
      page: filtros.page,
      limit: filtros.limit,
      total,
    };
  }

  async excluir(id: number) {
    return this.prisma.personagens.deleteMany({ where: { id } });
  }

  async atualizarNome(id: number, usuarioId: number, nome: string) {
    return this.prisma.personagens.update({
      where: { id, usuario_id: usuarioId },
      data: { nome },
    });
  }

  async listarRankingXp(filtros: RankingXpQueryDto) {
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;
    const skip = (page - 1) * limit;

    const condicoes: Prisma.personagensWhereInput = {
      usuarios: {
        is: {
          excluido_em: null,
        },
      },
    };

    if (filtros.especializacao_id !== undefined) {
      condicoes.especializacao_id = filtros.especializacao_id;
    }

    if (filtros.rank_id !== undefined) {
      condicoes.rank_id = filtros.rank_id;
    }

    const [total, personagens] = await Promise.all([
      this.prisma.personagens.count({ where: condicoes }),
      this.prisma.personagens.findMany({
        where: condicoes,
        select: {
          id: true,
          nome: true,
          usuario_id: true,
          especializacao_id: true,
          rank_id: true,
          xp_atual: true,
          vida_maxima: true,
          vida_atual: true,
          moedas: true,
          especializacoes: {
            select: {
              id: true,
              nome: true,
            },
          },
          ranks: {
            select: {
              id: true,
              nome: true,
              nivel_acesso: true,
            },
          },
        },
        orderBy: [
          { xp_atual: 'desc' },
          { id: 'asc' },
        ],
        skip,
        take: limit,
      }),
    ]);

    const items = personagens.map((p, index) => ({
      posicao: skip + index + 1,
      ...p,
    }));

    const total_paginas = Math.ceil(total / limit);

    return {
      items,
      page,
      limit,
      total,
      total_paginas,
    };
  }
}
