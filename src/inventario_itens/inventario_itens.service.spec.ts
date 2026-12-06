import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { tipo_perfil } from '../generated/prisma/client.js';
import { InventarioItensRepository } from './inventario_itens.repository.js';
import { InventarioItensService } from './inventario_itens.service.js';

describe('InventarioItensService', () => {
  const buscarPersonagemPorId = vi.fn();
  const buscarUsuarioComPerfil = vi.fn();
  const buscarItemPorId = vi.fn();
  const buscarSalaPorId = vi.fn();
  const buscarQuestaoPorId = vi.fn();
  const buscarProximaQuestaoDaSala = vi.fn();
  const buscarPorIdEPersonagem = vi.fn();
  const buscarPorItemEPersonagem = vi.fn();
  const listarItensDoPersonagem = vi.fn();
  const listarMochilaPaginada = vi.fn();
  const buscarTentativaAtivaDoPersonagem = vi.fn();
  const salvarCompraTransacao = vi.fn();
  const salvarVendaTransacao = vi.fn();
  const consumirItemTransacao = vi.fn();

  const repository = {
    buscarPersonagemPorId,
    buscarUsuarioComPerfil,
    buscarItemPorId,
    buscarSalaPorId,
    buscarQuestaoPorId,
    buscarProximaQuestaoDaSala,
    buscarPorIdEPersonagem,
    buscarPorItemEPersonagem,
    listarItensDoPersonagem,
    listarMochilaPaginada,
    buscarTentativaAtivaDoPersonagem,
    salvarCompraTransacao,
    salvarVendaTransacao,
    consumirItemTransacao,
  } as unknown as InventarioItensRepository;

  const service = new InventarioItensService(repository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('bloqueia comprarItem, venderItem e usarItem quando usuário não é dono do personagem', async () => {
    buscarPersonagemPorId.mockResolvedValue({ id: 1, usuario_id: 10, moedas: 100, vida_atual: 100 });
    buscarUsuarioComPerfil.mockResolvedValue({ perfis: { nome: tipo_perfil.ALUNO } });

    await expect(service.comprarItem(1, { item_id: 1, quantidade: 1 }, 99)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.venderItem(1, { item_id: 1, quantidade: 1 }, 99)).rejects.toThrow(
      ForbiddenException,
    );
    await expect(service.usarItem(1, 5, 99)).rejects.toThrow(ForbiddenException);
  });

  it('impede compra com saldo insuficiente ou acima do limite de 2 itens', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 10 });
    buscarItemPorId.mockResolvedValueOnce({ id: 1, nome: 'Poção', preco_moedas: 15, tipo_efeito: 'CURA' });

    await expect(service.comprarItem(1, { item_id: 1, quantidade: 1 }, 10)).rejects.toThrow(
      BadRequestException,
    );

    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 100 });
    buscarItemPorId.mockResolvedValueOnce({ id: 1, nome: 'Poção', preco_moedas: 15, tipo_efeito: 'CURA' });
    listarItensDoPersonagem.mockResolvedValueOnce([{ id: 5, item_id: 1, quantidade: 2 }]);

    await expect(service.comprarItem(1, { item_id: 1, quantidade: 1 }, 10)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('realiza compra válida respeitando limite de 2 itens e deduzindo moedas', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 50 });
    buscarItemPorId.mockResolvedValueOnce({ id: 2, nome: 'Poção', preco_moedas: 15, tipo_efeito: 'CURA' });
    listarItensDoPersonagem.mockResolvedValueOnce([{ id: 4, item_id: 2, quantidade: 1 }]);
    salvarCompraTransacao.mockResolvedValueOnce({
      moedas_atuais: 35,
      inventario: { id: 4, item_id: 2, quantidade: 2 },
    });

    const resultado = await service.comprarItem(1, { item_id: 2, quantidade: 1 }, 10);

    expect(salvarCompraTransacao).toHaveBeenCalledWith(1, 2, 1, 15, 4, 1);
    expect(resultado.moedas_atuais).toBe(35);
    expect(resultado.total_itens_inventario).toBe(2);
  });

  it('vende item por item_id ou inventario_id aplicando taxa de 10%', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10 });
    buscarPorItemEPersonagem.mockResolvedValueOnce({
      id: 5,
      quantidade: 2,
      itens: { id: 3, nome: 'Poção', preco_moedas: 50, tipo_efeito: 'CURA' },
    });
    salvarVendaTransacao.mockResolvedValueOnce({
      moedas_atuais: 145,
      inventario: { id: 5, quantidade: 1 },
    });

    const resultado = await service.venderItem(1, { item_id: 3, quantidade: 1 }, 10);

    expect(salvarVendaTransacao).toHaveBeenCalledWith(1, 5, 1, 45);
    expect(resultado.item_vendido.valor_total_recebido).toBe(45);
    expect(resultado.moedas_atuais).toBe(145);
  });

  it('bloqueia uso de item na sala marcada como boss_final e permite nas demais salas', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10, vida_atual: 80, vida_maxima: 100 });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 7,
      vida_restante: 80,
      salas_desafio: { id: 9, nome: 'Sala Final', boss_final: true },
    });

    await expect(service.usarItem(1, 5, 10)).rejects.toThrow(BadRequestException);

    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10, vida_atual: 60, vida_maxima: 100 });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      vida_restante: 60,
      salas_desafio: { id: 2, nome: 'Sala 317', boss_final: false },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 5,
      quantidade: 1,
      itens: { id: 1, nome: 'Poção de Vida', tipo_efeito: 'CURA', valor_efeito: 30 },
    });
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 5, 10);

    expect(consumirItemTransacao).toHaveBeenCalledWith(1, 5, 0, 90, 8, 90, undefined);
    expect(resultado.vida_atual).toBe(90);
    expect(resultado.quantidade_restante).toBe(0);
  });

  it('bloqueia listarMochila e findOne quando usuário não é dono nem monitor/admin', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10 });
    buscarUsuarioComPerfil.mockResolvedValueOnce({ perfis: { nome: tipo_perfil.ALUNO } });

    await expect(service.listarMochila(1, { page: 1, limit: 10 }, 99)).rejects.toThrow(
      ForbiddenException,
    );

    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10 });
    buscarUsuarioComPerfil.mockResolvedValueOnce({ perfis: { nome: tipo_perfil.MONITOR } });
    buscarPorIdEPersonagem.mockResolvedValueOnce({ id: 5, item_id: 1 });

    const registro = await service.findOne(1, 5, 99);
    expect(registro).toEqual({ id: 5, item_id: 1 });
  });

  it('lança NotFoundException ao listar mochila de personagem inexistente', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce(null);

    await expect(service.listarMochila(999, {}, 10)).rejects.toThrow(NotFoundException);
  });

  it('bloqueia descarte por outro usuário (mesmo monitor) e impede descarte de EASTER_EGG', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10 });
    buscarUsuarioComPerfil.mockResolvedValueOnce({ perfis: { nome: tipo_perfil.MONITOR } });

    await expect(service.descartarItem(1, 5, 99)).rejects.toThrow(ForbiddenException);

    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10 });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 5,
      quantidade: 1,
      itens: { id: 3, preco_moedas: 100, tipo_efeito: 'EASTER_EGG' },
    });

    await expect(service.descartarItem(1, 5, 10)).rejects.toThrow(BadRequestException);
  });

  it('aplica taxa de 10% (reembolso de 90%) no descarte/venda pelo dono', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({ id: 1, usuario_id: 10 });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 5,
      quantidade: 2,
      itens: { id: 3, preco_moedas: 50, tipo_efeito: 'CURA' },
    });
    salvarVendaTransacao.mockResolvedValueOnce({
      moedas_atuais: 145,
      inventario: { id: 5, quantidade: 1 },
    });

    const resultado = await service.descartarItem(1, 5, 10);

    expect(salvarVendaTransacao).toHaveBeenCalledWith(1, 5, 1, 45);
    expect(resultado.moedas_atuais).toBe(145);
  });

  it('cura tentativa ativa mesmo quando personagem está com vida_atual 100', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      sala_id: 2,
      vida_restante: 60,
      salas_desafio: { id: 2, nome: 'Sala 317', boss_final: false },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 5,
      quantidade: 1,
      itens: { id: 1, nome: 'Poção de Vida', tipo_efeito: 'CURA', valor_efeito: 30 },
    });
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 5, 10);

    expect(consumirItemTransacao).toHaveBeenCalledWith(1, 5, 0, 90, 8, 90, undefined);
    expect(resultado.vida_atual).toBe(90);
    expect(resultado.vida_restante).toBe(90);
    expect((resultado.efeito_aplicado as Record<string, unknown>).vida_recuperada).toBe(30);
  });

  it('elimina 2 alternativas incorretas em ELIMINAR_DUAS sem nunca remover a correta', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      sala_id: 1,
      vida_restante: 80,
      questao_atual_id: 10,
      salas_desafio: { id: 1, boss_final: false },
      quiz_questoes: {
        id: 10,
        resposta_correta: 'B',
        dica_texto: 'Dica B',
      },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 6,
      quantidade: 1,
      itens: { id: 2, nome: 'Cartas (Elimina 2)', tipo_efeito: 'ELIMINAR_DUAS', valor_efeito: 2 },
    });
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 6, 10);
    const efeito = resultado.efeito_aplicado as Record<string, unknown>;
    const eliminadas = efeito.alternativas_eliminadas as string[];
    const restantes = efeito.alternativas_restantes as string[];

    expect(eliminadas).toHaveLength(2);
    expect(eliminadas).not.toContain('B');
    expect(restantes).toContain('B');
    expect(restantes).toHaveLength(2);
  });

  it('usa item PULO avançando para próxima questão sem vazar resposta_correta', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
      xp_atual: 0,
      moedas: 60,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      sala_id: 1,
      vida_restante: 80,
      questao_atual_id: 10,
      pulos_restantes: 1,
      salas_desafio: { id: 1, boss_final: false, xp_recompensa: 100, moedas_recompensa: 50 },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 7,
      quantidade: 1,
      itens: { id: 3, nome: 'Vale Pulo', tipo_efeito: 'PULO', valor_efeito: 1 },
    });
    buscarProximaQuestaoDaSala.mockResolvedValueOnce({
      id: 11,
      sala_id: 1,
      topico_atributo: 'back_end',
      enunciado: 'Próxima questão',
      opcao_a: 'A',
      opcao_b: 'B',
      opcao_c: 'C',
      opcao_d: 'D',
      resposta_correta: 'C',
      dica_texto: 'Dica',
    });
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 7, 10);
    const efeito = resultado.efeito_aplicado as Record<string, unknown>;
    const proxima = efeito.proxima_questao as Record<string, unknown>;

    expect(consumirItemTransacao).toHaveBeenCalledWith(1, 7, 0, undefined, 8, undefined, undefined, {
      novaQuestaoAtualId: 11,
    });
    expect(efeito.status_tentativa).toBe('EM_ANDAMENTO');
    expect(proxima.id).toBe(11);
    expect(proxima).not.toHaveProperty('resposta_correta');
  });

  it('usa item PULO na última questão finalizando a tentativa com VITORIA e recompensas', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
      xp_atual: 50,
      moedas: 60,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      sala_id: 1,
      vida_restante: 80,
      questao_atual_id: 15,
      pulos_restantes: 1,
      salas_desafio: { id: 1, boss_final: false, xp_recompensa: 100, moedas_recompensa: 50 },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 7,
      quantidade: 1,
      itens: { id: 3, nome: 'Vale Pulo', tipo_efeito: 'PULO', valor_efeito: 1 },
    });
    buscarProximaQuestaoDaSala.mockResolvedValueOnce(null);
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 7, 10);
    const efeito = resultado.efeito_aplicado as Record<string, unknown>;

    expect(consumirItemTransacao).toHaveBeenCalledWith(1, 7, 0, undefined, 8, undefined, undefined, {
      novoStatusTentativa: 'VITORIA',
      finalizarTentativa: true,
      recompensaVitoria: { xpAtual: 150, moedas: 110, rankId: 2 },
    });
    expect(efeito.status_tentativa).toBe('VITORIA');
    expect(efeito.proxima_questao).toBeNull();
  });

  it('permite usar item PULO com modo_pulo CREDITAR apenas somando pulos', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      sala_id: 1,
      vida_restante: 80,
      questao_atual_id: 10,
      pulos_restantes: 1,
      salas_desafio: { id: 1, boss_final: false },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 7,
      quantidade: 1,
      itens: { id: 3, nome: 'Vale Pulo', tipo_efeito: 'PULO', valor_efeito: 1 },
    });
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 7, 10, { modo_pulo: 'CREDITAR' });
    const efeito = resultado.efeito_aplicado as Record<string, unknown>;

    expect(consumirItemTransacao).toHaveBeenCalledWith(1, 7, 0, undefined, 8, undefined, 2);
    expect(efeito.pulos_restantes).toBe(2);
  });

  it('usa item DICA retornando dica_texto da questão atual', async () => {
    buscarPersonagemPorId.mockResolvedValueOnce({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValueOnce({
      id: 8,
      sala_id: 1,
      vida_restante: 80,
      questao_atual_id: 10,
      salas_desafio: { id: 1, boss_final: false },
      quiz_questoes: {
        id: 10,
        resposta_correta: 'B',
        dica_texto: 'Pensar em POST para criação.',
      },
    });
    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 9,
      quantidade: 1,
      itens: { id: 5, nome: 'Pergaminho da Dica', tipo_efeito: 'DICA', valor_efeito: 1 },
    });
    consumirItemTransacao.mockResolvedValueOnce(null);

    const resultado = await service.usarItem(1, 9, 10);
    const efeito = resultado.efeito_aplicado as Record<string, unknown>;

    expect(efeito.questao_id).toBe(10);
    expect(efeito.dica).toBe('Pensar em POST para criação.');
  });

  it('lança erro ao usar ELIMINAR_DUAS, PULO ou DICA sem tentativa/questão ativa', async () => {
    buscarPersonagemPorId.mockResolvedValue({
      id: 1,
      usuario_id: 10,
      vida_atual: 100,
      vida_maxima: 100,
    });
    buscarTentativaAtivaDoPersonagem.mockResolvedValue(null);

    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 6,
      quantidade: 1,
      itens: { id: 2, nome: 'Cartas (Elimina 2)', tipo_efeito: 'ELIMINAR_DUAS', valor_efeito: 2 },
    });
    await expect(service.usarItem(1, 6, 10)).rejects.toThrow(BadRequestException);

    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 7,
      quantidade: 1,
      itens: { id: 3, nome: 'Vale Pulo', tipo_efeito: 'PULO', valor_efeito: 1 },
    });
    await expect(service.usarItem(1, 7, 10)).rejects.toThrow(BadRequestException);

    buscarPorIdEPersonagem.mockResolvedValueOnce({
      id: 9,
      quantidade: 1,
      itens: { id: 5, nome: 'Pergaminho da Dica', tipo_efeito: 'DICA', valor_efeito: 1 },
    });
    await expect(service.usarItem(1, 9, 10)).rejects.toThrow(BadRequestException);
  });
});
