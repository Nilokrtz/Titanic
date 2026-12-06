import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { FindInventarioQueryDto } from './dto/find-inventario-query.dto.js';

@Injectable()
export class InventarioItensRepository {
  constructor(private readonly prisma: PrismaService) {}

  async buscarPersonagemPorId(personagemId: number) {
    return this.prisma.personagens.findUnique({
      where: { id: personagemId },
    });
  }

  async buscarUsuarioComPerfil(usuarioId: number) {
    return this.prisma.usuarios.findUnique({
      where: { id: usuarioId },
      select: {
        perfis: { select: { nome: true } },
      },
    });
  }

  async buscarItemPorId(itemId: number) {
    return this.prisma.itens.findUnique({
      where: { id: itemId },
    });
  }

  async buscarSalaPorId(salaId: number) {
    return this.prisma.salas_desafio.findUnique({
      where: { id: salaId },
    });
  }

  async buscarQuestaoPorId(questaoId: number) {
    return this.prisma.quiz_questoes.findUnique({
      where: { id: questaoId },
    });
  }

  async buscarProximaQuestaoDaSala(salaId: number, depoisDaQuestaoId = 0) {
    return this.prisma.quiz_questoes.findFirst({
      where: {
        sala_id: salaId,
        id: { gt: depoisDaQuestaoId },
      },
      orderBy: { id: 'asc' },
    });
  }

  async buscarPorIdEPersonagem(id: number, personagemId: number) {
    return this.prisma.inventario_itens.findFirst({
      where: {
        id,
        personagem_id: personagemId,
      },
      include: { itens: true },
    });
  }

  async buscarPorItemEPersonagem(itemId: number, personagemId: number) {
    return this.prisma.inventario_itens.findFirst({
      where: {
        item_id: itemId,
        personagem_id: personagemId,
      },
      include: { itens: true },
    });
  }

  async listarItensDoPersonagem(personagemId: number) {
    return this.prisma.inventario_itens.findMany({
      where: { personagem_id: personagemId },
    });
  }

  async listarMochilaPaginada(personagemId: number, filtros: FindInventarioQueryDto) {
    const condicoes: Prisma.inventario_itensWhereInput = {
      personagem_id: personagemId,
    };

    if (filtros.quantidade_minima !== undefined) {
      condicoes.quantidade = {
        gte: filtros.quantidade_minima,
      };
    }

    if (filtros.tipo_efeito) {
      condicoes.itens = {
        tipo_efeito: {
          contains: filtros.tipo_efeito,
          mode: 'insensitive',
        },
      };
    }

    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;

    const [total, items] = await Promise.all([
      this.prisma.inventario_itens.count({
        where: condicoes,
      }),
      this.prisma.inventario_itens.findMany({
        where: condicoes,
        include: { itens: true },
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return { items, page, limit, total };
  }

  async buscarTentativaAtivaDoPersonagem(personagemId: number, tentativaId?: number) {
    return this.prisma.tentativas_sala.findFirst({
      where: {
        personagem_id: personagemId,
        status: 'EM_ANDAMENTO',
        ...(tentativaId ? { id: tentativaId } : {}),
      },
      include: {
        salas_desafio: true,
        quiz_questoes: true,
      },
    });
  }

  async salvarCompraTransacao(
    personagemId: number,
    itemId: number,
    quantidade: number,
    custoTotal: number,
    registroExistenteId?: number,
    quantidadeExistente?: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const debito = await tx.personagens.updateMany({
        where: {
          id: personagemId,
          moedas: { gte: custoTotal },
        },
        data: {
          moedas: { decrement: custoTotal },
        },
      });

      if (debito.count === 0) {
        throw new BadRequestException('Saldo insuficiente para concluir a compra.');
      }

      const personagemAtualizado = await tx.personagens.findUnique({
        where: { id: personagemId },
        select: { moedas: true },
      });

      let itemInventario;
      if (registroExistenteId) {
        itemInventario = await tx.inventario_itens.update({
          where: { id: registroExistenteId },
          data: {
            quantidade: (quantidadeExistente ?? 1) + quantidade,
          },
          include: { itens: true },
        });
      } else {
        itemInventario = await tx.inventario_itens.create({
          data: {
            personagem_id: personagemId,
            item_id: itemId,
            quantidade,
          },
          include: { itens: true },
        });
      }

      return {
        moedas_atuais: personagemAtualizado?.moedas ?? 0,
        inventario: itemInventario,
      };
    });
  }

  async salvarVendaTransacao(
    personagemId: number,
    registroId: number,
    quantidadeRestante: number,
    valorTotalRecebido: number,
  ) {
    return this.prisma.$transaction(async (tx) => {
      const personagemAtualizado = await tx.personagens.update({
        where: { id: personagemId },
        data: {
          moedas: { increment: valorTotalRecebido },
        },
      });

      let inventarioRestante = null;

      if (quantidadeRestante > 0) {
        inventarioRestante = await tx.inventario_itens.update({
          where: { id: registroId },
          data: { quantidade: quantidadeRestante },
          include: { itens: true },
        });
      } else {
        await tx.inventario_itens.delete({
          where: { id: registroId },
        });
      }

      return {
        moedas_atuais: personagemAtualizado.moedas,
        inventario: inventarioRestante,
      };
    });
  }

  async consumirItemTransacao(
    personagemId: number,
    registroId: number,
    quantidadeRestante: number,
    novaVidaPersonagem?: number,
    tentativaId?: number,
    novaVidaTentativa?: number,
    novosPulosTentativa?: number,
    opcoesExtra?: {
      novaQuestaoAtualId?: number;
      novoStatusTentativa?: 'EM_ANDAMENTO' | 'VITORIA';
      finalizarTentativa?: boolean;
      recompensaVitoria?: {
        xpAtual: number;
        moedas: number;
        rankId: number;
      };
    },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const dadosPersonagem: Prisma.personagensUpdateInput = {};
      if (novaVidaPersonagem !== undefined) {
        dadosPersonagem.vida_atual = novaVidaPersonagem;
      }
      if (opcoesExtra?.recompensaVitoria) {
        dadosPersonagem.xp_atual = opcoesExtra.recompensaVitoria.xpAtual;
        dadosPersonagem.moedas = opcoesExtra.recompensaVitoria.moedas;
        dadosPersonagem.ranks = { connect: { id: opcoesExtra.recompensaVitoria.rankId } };
      }

      if (Object.keys(dadosPersonagem).length > 0) {
        await tx.personagens.update({
          where: { id: personagemId },
          data: dadosPersonagem,
        });
      }

      if (tentativaId) {
        const dadosTentativa: Prisma.tentativas_salaUpdateInput = {};
        if (novaVidaTentativa !== undefined) {
          dadosTentativa.vida_restante = novaVidaTentativa;
        }
        if (novosPulosTentativa !== undefined) {
          dadosTentativa.pulos_restantes = novosPulosTentativa;
        }
        if (opcoesExtra?.novaQuestaoAtualId !== undefined) {
          dadosTentativa.quiz_questoes = { connect: { id: opcoesExtra.novaQuestaoAtualId } };
        }
        if (opcoesExtra?.novoStatusTentativa !== undefined) {
          dadosTentativa.status = opcoesExtra.novoStatusTentativa;
        }
        if (opcoesExtra?.finalizarTentativa) {
          dadosTentativa.finalizado_em = new Date();
        }

        if (Object.keys(dadosTentativa).length > 0) {
          await tx.tentativas_sala.update({
            where: { id: tentativaId },
            data: dadosTentativa,
          });
        }
      }

      if (quantidadeRestante > 0) {
        return tx.inventario_itens.update({
          where: { id: registroId },
          data: { quantidade: quantidadeRestante },
          include: { itens: true },
        });
      }

      await tx.inventario_itens.delete({
        where: { id: registroId },
      });
      return null;
    });
  }
}
