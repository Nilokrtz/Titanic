import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { FindCassinoQueryDto } from './dto/find-cassino-query.dto.js';
import { UpdateCassinoDto } from './dto/update-cassino.dto.js';
import { CreateCassinoDto } from './dto/create-cassino.dto.js';
import { Prisma } from '../generated/prisma/client.js';

@Injectable()
export class CassinoRepository {
  constructor(private readonly prisma: PrismaService) {}

  async criar(dados: CreateCassinoDto) {
    return this.prisma.cassino.create({
      data: dados,
    });
  }

  async buscarPorNome(nome: string) {
    return this.prisma.cassino.findUnique({
      where: { nome },
    });
  }

  async buscarPorId(id: number) {
    return this.prisma.cassino.findUnique({
      where: { id },
    });
  }

  async listarComPaginacao(filtros: FindCassinoQueryDto) {
    const page = filtros.page ?? 1;
    const limit = filtros.limit ?? 10;
    const skip = (page - 1) * limit;

    const where: Prisma.cassinoWhereInput = {};

    if (filtros.nome) {
      where.nome = { contains: filtros.nome, mode: 'insensitive' };
    }

    if (filtros.tipo_recompensa) {
      where.tipo_recompensa = { contains: filtros.tipo_recompensa, mode: 'insensitive' };
    }

    const [dados, total] = await Promise.all([
      this.prisma.cassino.findMany({
        where,
        skip,
        take: limit,
        orderBy: { id: 'asc' },
      }),
      this.prisma.cassino.count({ where }),
    ]);

    return { dados, total };
  }

  async atualizar(id: number, dados: UpdateCassinoDto) {
    return this.prisma.cassino.update({
      where: { id },
      data: dados,
    });
  }

  async remover(id: number) {
    return this.prisma.cassino.delete({
      where: { id },
    });
  }

  async executarApostaTransacao(
    personagemId: number,
    usuarioId: number,
    valorAposta: number,
    sortearOpcao: <T extends { chance_porcentagem: number }>(opcoes: T[]) => {
      opcaoSorteada: T;
      numeroSorteado: number;
    },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const personagem = await tx.personagens.findUnique({
        where: { id: personagemId },
      });

      if (!personagem) {
        throw new NotFoundException(`Personagem com ID ${personagemId} não encontrado.`);
      }

      if (personagem.usuario_id !== usuarioId) {
        throw new ForbiddenException('Apenas o dono do personagem pode realizar apostas.');
      }

      const opcoesCassino = await tx.cassino.findMany({
        orderBy: { id: 'asc' },
      });

      if (opcoesCassino.length === 0) {
        throw new BadRequestException('O cassino não possui opções de prêmios cadastradas.');
      }

      const somaChances = opcoesCassino.reduce((soma, opcao) => soma + opcao.chance_porcentagem, 0);
      if (somaChances <= 0) {
        throw new BadRequestException('As opções do cassino não possuem chances válidas.');
      }

      const debito = await tx.personagens.updateMany({
        where: {
          id: personagemId,
          moedas: { gte: valorAposta },
        },
        data: {
          moedas: { decrement: valorAposta },
        },
      });

      if (debito.count === 0) {
        throw new BadRequestException(
          `Saldo insuficiente. Você precisa de pelo menos ${valorAposta} moedas para apostar.`,
        );
      }

      const { opcaoSorteada, numeroSorteado } = sortearOpcao(opcoesCassino);

      let resultado = '';
      let itemGanho: string | null = null;

      if (opcaoSorteada.tipo_recompensa === 'NADA') {
        resultado = `[${opcaoSorteada.nome}] ${opcaoSorteada.descricao ?? 'Você perdeu a aposta!'}`;
      } else if (opcaoSorteada.tipo_recompensa === 'MOEDAS') {
        const premioMoedas = opcaoSorteada.valor_recompensa;
        if (premioMoedas > 0) {
          await tx.personagens.update({
            where: { id: personagemId },
            data: { moedas: { increment: premioMoedas } },
          });
        }
        resultado = `[${opcaoSorteada.nome}] ${opcaoSorteada.descricao ?? `Você ganhou ${premioMoedas} moedas!`}`;
      } else if (opcaoSorteada.tipo_recompensa === 'MULTIPLICADOR') {
        const premioMoedas = valorAposta * opcaoSorteada.valor_recompensa;
        if (premioMoedas > 0) {
          await tx.personagens.update({
            where: { id: personagemId },
            data: { moedas: { increment: premioMoedas } },
          });
        }
        resultado = `[${opcaoSorteada.nome}] Você multiplicou sua aposta (${valorAposta} x ${opcaoSorteada.valor_recompensa}) e ganhou ${premioMoedas} moedas!`;
      } else if (opcaoSorteada.tipo_recompensa === 'ITEM') {
        const todosItens = await tx.itens.findMany({
          where: {
            OR: [{ tipo_efeito: null }, { tipo_efeito: { not: 'EASTER_EGG' } }],
          },
        });

        if (todosItens.length === 0) {
          await tx.personagens.update({
            where: { id: personagemId },
            data: { moedas: { increment: valorAposta } },
          });
          resultado =
            'Você tirou um item, mas não há itens elegíveis no banco! Sua aposta foi devolvida.';
        } else {
          const itemSorteado = todosItens[Math.floor(Math.random() * todosItens.length)];
          const valorItem = itemSorteado.preco_moedas;

          const inventarioAtual = await tx.inventario_itens.findMany({
            where: { personagem_id: personagemId },
          });
          const totalItensNoInventario = inventarioAtual.reduce(
            (total, registro) => total + (registro.quantidade ?? 0),
            0,
          );

          if (totalItensNoInventario >= 2) {
            await tx.personagens.update({
              where: { id: personagemId },
              data: { moedas: { increment: valorItem } },
            });
            resultado = `Você tirou o item '${itemSorteado.nome}'! Como seu inventário está cheio, ganhe o valor dele em moedas (+${valorItem} moedas).`;
          } else {
            itemGanho = itemSorteado.nome;
            resultado = `Parabéns! Você teve uma sorte grande e ganhou o item: ${itemSorteado.nome}!`;

            const itemExistente = inventarioAtual.find((inv) => inv.item_id === itemSorteado.id);

            if (itemExistente) {
              await tx.inventario_itens.update({
                where: { id: itemExistente.id },
                data: { quantidade: { increment: 1 } },
              });
            } else {
              await tx.inventario_itens.create({
                data: {
                  personagem_id: personagemId,
                  item_id: itemSorteado.id,
                  quantidade: 1,
                },
              });
            }
          }
        }
      }

      const personagemAtualizado = await tx.personagens.findUnique({
        where: { id: personagemId },
        select: { moedas: true },
      });

      return {
        personagem_id: personagemId,
        valor_apostado: valorAposta,
        mensagem: resultado,
        opcao_sorteada: opcaoSorteada.nome,
        tipo_recompensa: opcaoSorteada.tipo_recompensa,
        numero_sorteado: numeroSorteado,
        moedas_restantes: personagemAtualizado?.moedas ?? 0,
        item_recebido: itemGanho,
      };
    });
  }
}
