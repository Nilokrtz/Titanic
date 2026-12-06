import { Injectable, BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { tipo_perfil } from '../generated/prisma/client.js';
import { InventarioItensRepository } from './inventario_itens.repository.js';
import { FindInventarioQueryDto } from './dto/find-inventario-query.dto.js';
import { ComprarItemDto } from './dto/comprar-item.dto.js';
import { VenderItemDto } from './dto/vender-item.dto.js';
import { UsarItemDto } from './dto/usar-item.dto.js';

@Injectable()
export class InventarioItensService {
  constructor(private readonly repository: InventarioItensRepository) {}

  async comprarItem(
    personagemId: number,
    comprarItemDto: ComprarItemDto,
    usuarioId: number,
  ) {
    const quantidade = comprarItemDto.quantidade ?? 1;
    if (quantidade <= 0) {
      throw new BadRequestException(
        'A quantidade a comprar deve ser maior que zero.',
      );
    }

    if (quantidade > 2) {
      throw new BadRequestException(
        'O personagem só pode carregar no máximo 2 itens no inventário.',
      );
    }

    const personagem = await this.validarAcessoPersonagem(
      personagemId,
      usuarioId,
      false,
    );

    const item = await this.repository.buscarItemPorId(comprarItemDto.item_id);
    if (!item) {
      throw new NotFoundException('Item não encontrado na loja.');
    }

    if (item.tipo_efeito === 'EASTER_EGG') {
      throw new BadRequestException(
        'Itens lendários do tipo Easter Egg não estão disponíveis para compra.',
      );
    }

    const custoTotal = item.preco_moedas * quantidade;
    const saldoAtual = personagem.moedas ?? 0;

    if (saldoAtual < custoTotal) {
      throw new BadRequestException(
        `Saldo insuficiente. O item custa ${custoTotal} moeda(s), mas o personagem possui apenas ${saldoAtual} moeda(s). O saldo não pode ficar negativo.`,
      );
    }

    const inventarioAtual = await this.repository.listarItensDoPersonagem(personagemId);
    const totalItensAtuais = inventarioAtual.reduce(
      (acc, curr) => acc + (curr.quantidade ?? 1),
      0,
    );

    if (totalItensAtuais + quantidade > 2) {
      throw new BadRequestException(
        `O personagem só pode carregar no máximo 2 itens no inventário. O inventário atual já possui ${totalItensAtuais} item(ns).`,
      );
    }

    const itemExistente = inventarioAtual.find(
      (inv) => inv.item_id === comprarItemDto.item_id,
    );

    const resultado = await this.repository.salvarCompraTransacao(
      personagemId,
      item.id,
      quantidade,
      custoTotal,
      itemExistente?.id,
      itemExistente?.quantidade ?? undefined,
    );

    return {
      mensagem: 'Item comprado com sucesso.',
      item: {
        id: item.id,
        nome: item.nome,
        preco_unitario: item.preco_moedas,
        quantidade_comprada: quantidade,
        custo_total: custoTotal,
      },
      moedas_atuais: resultado.moedas_atuais,
      total_itens_inventario: totalItensAtuais + quantidade,
      inventario: resultado.inventario,
    };
  }

  async venderItem(
    personagemId: number,
    venderItemDto: VenderItemDto,
    usuarioId: number,
  ) {
    const { item_id, inventario_id } = venderItemDto;

    if (!item_id && !inventario_id) {
      throw new BadRequestException(
        'Informe o item_id ou inventario_id do item a ser vendido.',
      );
    }

    const quantidade = venderItemDto.quantidade ?? 1;
    if (quantidade <= 0) {
      throw new BadRequestException(
        'A quantidade a vender deve ser maior que zero.',
      );
    }

    await this.validarAcessoPersonagem(personagemId, usuarioId, false);

    const registro = inventario_id
      ? await this.repository.buscarPorIdEPersonagem(inventario_id, personagemId)
      : await this.repository.buscarPorItemEPersonagem(item_id!, personagemId);

    if (!registro || !registro.itens) {
      throw new NotFoundException(
        'Item não encontrado no inventário deste personagem.',
      );
    }

    const itemCatalogo = registro.itens;

    if (itemCatalogo.tipo_efeito === 'EASTER_EGG') {
      throw new BadRequestException(
        'Itens lendários do tipo Easter Egg não podem ser vendidos.',
      );
    }

    const quantidadeAtual = registro.quantidade ?? 1;
    if (quantidadeAtual < quantidade) {
      throw new BadRequestException(
        `Quantidade insuficiente no inventário. O personagem possui ${quantidadeAtual} unidade(s) e tentou vender ${quantidade}.`,
      );
    }

    const precoOriginalUnitario = itemCatalogo.preco_moedas;
    const valorUnitarioVenda = Math.floor(precoOriginalUnitario * 0.9);
    const valorTotalRecebido = valorUnitarioVenda * quantidade;
    const quantidadeRestante = quantidadeAtual - quantidade;

    const resultado = await this.repository.salvarVendaTransacao(
      personagemId,
      registro.id,
      quantidadeRestante,
      valorTotalRecebido,
    );

    return {
      mensagem: 'Venda realizada com sucesso com aplicação de 10% de taxa.',
      item_vendido: {
        id: itemCatalogo.id,
        nome: itemCatalogo.nome,
        preco_original: precoOriginalUnitario,
        valor_unitario_venda: valorUnitarioVenda,
        quantidade_vendida: quantidade,
        valor_total_recebido: valorTotalRecebido,
      },
      moedas_atuais: resultado.moedas_atuais,
      quantidade_restante: quantidadeRestante,
      inventario: resultado.inventario,
    };
  }

  async usarItem(
    personagemId: number,
    id: number,
    usuarioId: number,
    usarItemDto?: UsarItemDto,
  ) {
    const personagem = await this.validarAcessoPersonagem(
      personagemId,
      usuarioId,
      false,
    );

    if ((personagem.vida_atual ?? 100) <= 0) {
      throw new BadRequestException(
        'Personagem derrotado (vida zerada / Game Over). Não é possível usar itens.',
      );
    }

    const tentativaAtiva = await this.repository.buscarTentativaAtivaDoPersonagem(
      personagemId,
      usarItemDto?.tentativa_id,
    );

    if (tentativaAtiva && tentativaAtiva.vida_restante <= 0) {
      throw new BadRequestException(
        'Tentativa derrotada (vida zerada / Game Over). Não é possível usar itens.',
      );
    }

    const salaVerificar =
      tentativaAtiva?.salas_desafio ??
      (usarItemDto?.sala_id
        ? await this.repository.buscarSalaPorId(usarItemDto.sala_id)
        : null);

    if (salaVerificar?.boss_final) {
      throw new BadRequestException(
        'É proibido usar qualquer item durante a batalha na sala do Boss Final.',
      );
    }

    const registro = await this.repository.buscarPorIdEPersonagem(id, personagemId);

    if (!registro || !registro.itens) {
      throw new NotFoundException(
        'Item não encontrado no inventário deste personagem.',
      );
    }

    const itemCatalogo = registro.itens;

    if (itemCatalogo.tipo_efeito === 'EASTER_EGG') {
      throw new BadRequestException(
        'Itens lendários do tipo Easter Egg são itens comemorativos e não podem ser consumidos.',
      );
    }

    const quantidadeAtual = registro.quantidade ?? 1;
    if (quantidadeAtual <= 0) {
      throw new BadRequestException(
        'Quantidade do item no inventário insuficiente para uso.',
      );
    }

    const efeito = itemCatalogo.tipo_efeito?.toUpperCase() ?? '';
    const valorEfeito = itemCatalogo.valor_efeito ?? 0;

    let detalheEfeito = '';
    let vidaAtualizada = tentativaAtiva
      ? tentativaAtiva.vida_restante
      : (personagem.vida_atual ?? 100);
    let novaVidaPersonagem: number | undefined;
    let novaVidaTentativa: number | undefined;
    let novosPulosTentativa: number | undefined;
    let opcoesExtra:
      | {
          novaQuestaoAtualId?: number;
          novoStatusTentativa?: 'EM_ANDAMENTO' | 'VITORIA';
          finalizarTentativa?: boolean;
          recompensaVitoria?: {
            xpAtual: number;
            moedas: number;
            rankId: number;
          };
        }
      | undefined;
    const dadosEfeitoExtra: Record<string, unknown> = {};

    if (
      efeito.includes('CURA') ||
      efeito.includes('VIDA') ||
      efeito.includes('HEAL')
    ) {
      const vidaMaxima = personagem.vida_maxima ?? 100;
      const vidaBase = tentativaAtiva
        ? tentativaAtiva.vida_restante
        : (personagem.vida_atual ?? 100);
      const curaEfetiva = valorEfeito > 0 ? valorEfeito : 30;
      vidaAtualizada = Math.min(vidaBase + curaEfetiva, vidaMaxima);
      const vidaRecuperada = Math.max(0, vidaAtualizada - vidaBase);
      novaVidaPersonagem = vidaAtualizada;

      if (tentativaAtiva) {
        novaVidaTentativa = vidaAtualizada;
      }

      dadosEfeitoExtra.vida_recuperada = vidaRecuperada;
      detalheEfeito = `Recuperou ${vidaRecuperada} ponto(s) de vida. Vida atual: ${vidaAtualizada}/${vidaMaxima}.`;
    } else if (efeito.includes('PULO') || efeito.includes('SKIP')) {
      if (!tentativaAtiva || tentativaAtiva.sala_id == null) {
        throw new BadRequestException(
          'O item de pulo só pode ser usado durante uma tentativa ativa em uma sala.',
        );
      }

      const pulosAdicionados = valorEfeito > 0 ? valorEfeito : 1;
      if (usarItemDto?.modo_pulo === 'CREDITAR') {
        novosPulosTentativa =
          (tentativaAtiva.pulos_restantes ?? 0) + pulosAdicionados;
        dadosEfeitoExtra.pulos_restantes = novosPulosTentativa;
        detalheEfeito = `Adicionou ${pulosAdicionados} pulo(s) na tentativa ativa.`;
      } else {
        const questaoPuladaId =
          usarItemDto?.questao_id ?? tentativaAtiva.questao_atual_id ?? 0;
        const proximaQuestao = await this.repository.buscarProximaQuestaoDaSala(
          tentativaAtiva.sala_id,
          questaoPuladaId,
        );

        const pulosExtras = pulosAdicionados > 1 ? pulosAdicionados - 1 : 0;
        const pulosRestantes =
          (tentativaAtiva.pulos_restantes ?? 0) + pulosExtras;
        if (pulosExtras > 0) {
          novosPulosTentativa = pulosRestantes;
        }

        dadosEfeitoExtra.questao_pulada_id = questaoPuladaId;
        dadosEfeitoExtra.pulos_restantes = pulosRestantes;

        if (proximaQuestao) {
          const { resposta_correta: _oculta, ...questaoSemResposta } =
            proximaQuestao;
          opcoesExtra = {
            novaQuestaoAtualId: proximaQuestao.id,
          };
          dadosEfeitoExtra.proxima_questao = questaoSemResposta;
          dadosEfeitoExtra.status_tentativa = 'EM_ANDAMENTO';
          detalheEfeito = `Questão pulada! Avançou para a questão #${proximaQuestao.id}.`;
        } else {
          const sala = tentativaAtiva.salas_desafio;
          const xpGanho = sala?.xp_recompensa ?? 0;
          const moedasGanhas = sala?.moedas_recompensa ?? 0;
          const xpAtual = (personagem.xp_atual ?? 0) + xpGanho;
          const moedas = (personagem.moedas ?? 0) + moedasGanhas;
          const rankId =
            xpAtual >= 300 ? 4 : xpAtual >= 200 ? 3 : xpAtual >= 100 ? 2 : 1;

          opcoesExtra = {
            novoStatusTentativa: 'VITORIA',
            finalizarTentativa: true,
            recompensaVitoria: { xpAtual, moedas, rankId },
          };
          dadosEfeitoExtra.proxima_questao = null;
          dadosEfeitoExtra.status_tentativa = 'VITORIA';
          dadosEfeitoExtra.recompensa = {
            xp_ganho: xpGanho,
            moedas_ganhas: moedasGanhas,
            xp_atual: xpAtual,
            moedas_atuais: moedas,
            rank_id: rankId,
          };
          detalheEfeito =
            'Última questão pulada! Parabéns, você venceu a fase.';
        }
      }
    } else if (efeito.includes('ELIMINA') || efeito.includes('CARTAS')) {
      const questaoAtual = await this.resolverQuestaoAtual(
        usarItemDto?.questao_id,
        tentativaAtiva,
      );

      const qtdEliminar = valorEfeito > 0 ? valorEfeito : 2;
      const respostaCerta = questaoAtual.resposta_correta?.trim().toUpperCase();
      const todasLetras = ['A', 'B', 'C', 'D'];
      const incorretas = todasLetras.filter((letra) => letra !== respostaCerta);

      for (let i = incorretas.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [incorretas[i], incorretas[j]] = [incorretas[j], incorretas[i]];
      }

      const alternativasEliminadas = incorretas
        .slice(0, Math.min(qtdEliminar, incorretas.length))
        .sort();
      const alternativasRestantes = todasLetras.filter(
        (letra) => !alternativasEliminadas.includes(letra),
      );

      dadosEfeitoExtra.questao_id = questaoAtual.id;
      dadosEfeitoExtra.alternativas_eliminadas = alternativasEliminadas;
      dadosEfeitoExtra.alternativas_restantes = alternativasRestantes;
      detalheEfeito = `Eliminou as alternativas incorretas: ${alternativasEliminadas.join(', ')}.`;
    } else if (efeito.includes('DICA') || efeito.includes('HINT')) {
      const questaoAtual = await this.resolverQuestaoAtual(
        usarItemDto?.questao_id,
        tentativaAtiva,
      );
      const dica =
        questaoAtual.dica_texto?.trim() ||
        'Esta questão não possui dica cadastrada.';

      dadosEfeitoExtra.questao_id = questaoAtual.id;
      dadosEfeitoExtra.dica = dica;
      detalheEfeito = `Dica revelada: ${dica}`;
    } else {
      detalheEfeito = `Efeito '${itemCatalogo.tipo_efeito}' ativado com valor ${valorEfeito}.`;
    }

    const quantidadeRestante = quantidadeAtual - 1;
    const inventarioRestante = opcoesExtra
      ? await this.repository.consumirItemTransacao(
          personagemId,
          registro.id,
          quantidadeRestante,
          novaVidaPersonagem,
          tentativaAtiva?.id,
          novaVidaTentativa,
          novosPulosTentativa,
          opcoesExtra,
        )
      : await this.repository.consumirItemTransacao(
          personagemId,
          registro.id,
          quantidadeRestante,
          novaVidaPersonagem,
          tentativaAtiva?.id,
          novaVidaTentativa,
          novosPulosTentativa,
        );

    return {
      mensagem: `Item '${itemCatalogo.nome}' utilizado com sucesso.`,
      efeito_aplicado: {
        item_id: itemCatalogo.id,
        nome: itemCatalogo.nome,
        tipo_efeito: itemCatalogo.tipo_efeito,
        valor_efeito: itemCatalogo.valor_efeito,
        detalhe: detalheEfeito,
        ...dadosEfeitoExtra,
      },
      vida_atual: vidaAtualizada,
      ...(novaVidaTentativa !== undefined
        ? { vida_restante: novaVidaTentativa }
        : {}),
      quantidade_restante: quantidadeRestante,
      inventario: inventarioRestante,
    };
  }

  private async resolverQuestaoAtual(
    questaoIdInformada: number | undefined,
    tentativaAtiva: {
      questao_atual_id?: number | null;
      quiz_questoes?: {
        id: number;
        resposta_correta: string | null;
        dica_texto: string | null;
      } | null;
    } | null,
  ) {
    if (questaoIdInformada !== undefined) {
      const questao = await this.repository.buscarQuestaoPorId(questaoIdInformada);
      if (!questao) {
        throw new NotFoundException('Questão informada não encontrada.');
      }
      return questao;
    }

    if (tentativaAtiva?.quiz_questoes) {
      return tentativaAtiva.quiz_questoes;
    }

    if (tentativaAtiva?.questao_atual_id) {
      const questao = await this.repository.buscarQuestaoPorId(
        tentativaAtiva.questao_atual_id,
      );
      if (questao) {
        return questao;
      }
    }

    throw new BadRequestException(
      'Este item só pode ser usado durante uma tentativa ativa com uma questão em andamento.',
    );
  }

  private async validarAcessoPersonagem(
    personagemId: number,
    usuarioId: number,
    permitirMonitor: boolean,
  ) {
    const personagem = await this.repository.buscarPersonagemPorId(personagemId);

    if (!personagem) {
      throw new NotFoundException('Personagem não encontrado.');
    }

    if (personagem.usuario_id === usuarioId) {
      return personagem;
    }

    const usuario = await this.repository.buscarUsuarioComPerfil(usuarioId);
    const perfil = usuario?.perfis?.nome;
    const autorizado =
      perfil === tipo_perfil.ADMIN_PROFESSOR ||
      (permitirMonitor && perfil === tipo_perfil.MONITOR);

    if (!autorizado) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar ou alterar o inventário deste personagem.',
      );
    }

    return personagem;
  }

  async findOne(personagemId: number, id: number, usuarioId: number) {
    await this.validarAcessoPersonagem(personagemId, usuarioId, true);

    const registro = await this.repository.buscarPorIdEPersonagem(
      id,
      personagemId,
    );

    if (!registro) {
      throw new NotFoundException(
        'Item nao encontrado no inventario deste personagem.',
      );
    }

    return registro;
  }

  async listarMochila(personagemId: number, filtros: FindInventarioQueryDto, usuarioId: number) {
    await this.validarAcessoPersonagem(personagemId, usuarioId, true);
    return this.repository.listarMochilaPaginada(personagemId, filtros);
  }

  async descartarItem(personagemId: number, id: number, usuarioId: number) {
    await this.validarAcessoPersonagem(personagemId, usuarioId, false);

    const registro = await this.repository.buscarPorIdEPersonagem(
      id,
      personagemId,
    );

    if (!registro || !registro.itens) {
      throw new NotFoundException(
        'Item não encontrado no inventário deste personagem.',
      );
    }

    if (registro.itens.tipo_efeito === 'EASTER_EGG') {
      throw new BadRequestException(
        'Itens lendários do tipo Easter Egg não podem ser vendidos ou descartados.',
      );
    }

    const valorReembolso = Math.floor(registro.itens.preco_moedas * 0.9);
    const quantidadeAtual = registro.quantidade ?? 1;
    const quantidadeRestante = quantidadeAtual - 1;

    const resultado = await this.repository.salvarVendaTransacao(
      personagemId,
      registro.id,
      quantidadeRestante,
      valorReembolso,
    );

    if (quantidadeAtual > 1) {
      return {
        mensagem: 'Uma unidade do item foi vendida com 10% de taxa.',
        moedas_atuais: resultado.moedas_atuais,
        inventario: resultado.inventario,
      };
    }

    return {
      mensagem: 'Item vendido completamente da mochila com 10% de taxa.',
      moedas_atuais: resultado.moedas_atuais,
    };
  }
}
