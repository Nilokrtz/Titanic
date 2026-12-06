import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CassinoRepository } from './cassino.repository.js';
import { CassinoService } from './cassino.service.js';

describe('CassinoService e CassinoRepository', () => {
  const criar = vi.fn();
  const buscarPorNome = vi.fn();
  const buscarPorId = vi.fn();
  const listarComPaginacao = vi.fn();
  const atualizar = vi.fn();
  const remover = vi.fn();
  const executarApostaTransacao = vi.fn();

  const repository = {
    criar,
    buscarPorNome,
    buscarPorId,
    listarComPaginacao,
    atualizar,
    remover,
    executarApostaTransacao,
  } as unknown as CassinoRepository;

  const service = new CassinoService(repository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('retorna page numérico (não objeto query) em findAll', async () => {
    listarComPaginacao.mockResolvedValueOnce({
      dados: [{ id: 1, nome: 'Sem Sorte' }],
      total: 1,
    });

    const resultado = await service.findAll({ page: 2, limit: 5 });

    expect(resultado).toEqual({
      dados: [{ id: 1, nome: 'Sem Sorte' }],
      total: 1,
      page: 2,
      limit: 5,
      totalPaginas: 1,
    });
  });

  it('rejeita opção MULTIPLICADOR com valor_recompensa menor que 1 ao criar ou atualizar', async () => {
    buscarPorNome.mockResolvedValueOnce(null);

    await expect(
      service.create({
        nome: 'Dobro Inválido',
        tipo_recompensa: 'MULTIPLICADOR',
        valor_recompensa: 0,
        chance_porcentagem: 10,
      }),
    ).rejects.toThrow(BadRequestException);

    buscarPorId.mockResolvedValueOnce({
      id: 3,
      nome: 'Dobro de moedas',
      tipo_recompensa: 'MOEDAS',
      valor_recompensa: 0,
      chance_porcentagem: 15,
    });

    await expect(
      service.update(3, { tipo_recompensa: 'MULTIPLICADOR' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('delega aposta para executarApostaTransacao com valor fixo de 20 moedas e rejeita outros valores', async () => {
    executarApostaTransacao.mockResolvedValueOnce({
      personagem_id: 1,
      valor_apostado: 20,
      moedas_restantes: 180,
    });

    const resultado = await service.apostar(1, 10, { valor_aposta: 20 });

    expect(executarApostaTransacao).toHaveBeenCalledWith(
      1,
      10,
      20,
      expect.any(Function),
    );
    expect(resultado.moedas_restantes).toBe(180);

    await expect(
      service.apostar(1, 10, { valor_aposta: 50 }),
    ).rejects.toThrow(BadRequestException);
  });

  describe('executarApostaTransacao', () => {
    const criarTxMock = () => ({
      personagens: {
        findUnique: vi.fn(),
        updateMany: vi.fn(),
        update: vi.fn(),
      },
      cassino: {
        findMany: vi.fn(),
      },
      itens: {
        findMany: vi.fn(),
      },
      inventario_itens: {
        findMany: vi.fn(),
        update: vi.fn(),
        create: vi.fn(),
      },
    });

    it('lança NotFoundException quando personagem não existe', async () => {
      const tx = criarTxMock();
      tx.personagens.findUnique.mockResolvedValueOnce(null);
      const prisma = {
        $transaction: vi.fn((cb: (t: typeof tx) => Promise<unknown>) => cb(tx)),
      } as unknown as PrismaService;
      const repoReal = new CassinoRepository(prisma);

      await expect(
        repoReal.executarApostaTransacao(99, 10, 20, (opcoes) => ({
          opcaoSorteada: opcoes[0],
          numeroSorteado: 1,
        })),
      ).rejects.toThrow(NotFoundException);
    });

    it('bloqueia aposta quando personagem pertence a outro usuário', async () => {
      const tx = criarTxMock();
      tx.personagens.findUnique.mockResolvedValueOnce({
        id: 1,
        usuario_id: 2,
        moedas: 100,
      });
      const prisma = {
        $transaction: vi.fn((cb: (t: typeof tx) => Promise<unknown>) => cb(tx)),
      } as unknown as PrismaService;
      const repoReal = new CassinoRepository(prisma);

      await expect(
        repoReal.executarApostaTransacao(1, 999, 20, (opcoes) => ({
          opcaoSorteada: opcoes[0],
          numeroSorteado: 1,
        })),
      ).rejects.toThrow(ForbiddenException);
    });

    it('bloqueia aposta quando saldo é insuficiente na atualização atômica', async () => {
      const tx = criarTxMock();
      tx.personagens.findUnique.mockResolvedValueOnce({
        id: 1,
        usuario_id: 10,
        moedas: 10,
      });
      tx.cassino.findMany.mockResolvedValueOnce([
        { id: 1, nome: 'Sem Sorte', tipo_recompensa: 'NADA', valor_recompensa: 0, chance_porcentagem: 100 },
      ]);
      tx.personagens.updateMany.mockResolvedValueOnce({ count: 0 });

      const prisma = {
        $transaction: vi.fn((cb: (t: typeof tx) => Promise<unknown>) => cb(tx)),
      } as unknown as PrismaService;
      const repoReal = new CassinoRepository(prisma);

      await expect(
        repoReal.executarApostaTransacao(1, 10, 20, (opcoes) => ({
          opcaoSorteada: opcoes[0],
          numeroSorteado: 1,
        })),
      ).rejects.toThrow(BadRequestException);
    });

    it('paga valor_aposta * valor_recompensa na opção MULTIPLICADOR dentro da transação', async () => {
      const tx = criarTxMock();
      tx.personagens.findUnique
        .mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 200 })
        .mockResolvedValueOnce({ moedas: 250 });
      tx.cassino.findMany.mockResolvedValueOnce([
        {
          id: 3,
          nome: 'Dobro de moedas',
          tipo_recompensa: 'MULTIPLICADOR',
          valor_recompensa: 2,
          chance_porcentagem: 100,
          descricao: 'Dobra o valor apostado',
        },
      ]);
      tx.personagens.updateMany.mockResolvedValueOnce({ count: 1 });
      tx.personagens.update.mockResolvedValueOnce({ id: 1, moedas: 250 });

      const prisma = {
        $transaction: vi.fn((cb: (t: typeof tx) => Promise<unknown>) => cb(tx)),
      } as unknown as PrismaService;
      const repoReal = new CassinoRepository(prisma);

      const resultado = await repoReal.executarApostaTransacao(1, 10, 50, (opcoes) => ({
        opcaoSorteada: opcoes[0],
        numeroSorteado: 10,
      }));

      expect(tx.personagens.updateMany).toHaveBeenCalledWith({
        where: { id: 1, moedas: { gte: 50 } },
        data: { moedas: { decrement: 50 } },
      });
      expect(tx.personagens.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { moedas: { increment: 100 } },
      });
      expect(resultado.moedas_restantes).toBe(250);
      expect(resultado.valor_apostado).toBe(50);
    });

    it('processa NADA e MOEDAS corretamente dentro da transação', async () => {
      const txNada = criarTxMock();
      txNada.personagens.findUnique
        .mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 100 })
        .mockResolvedValueOnce({ moedas: 80 });
      txNada.cassino.findMany.mockResolvedValueOnce([
        { id: 1, nome: 'Sem Sorte', tipo_recompensa: 'NADA', valor_recompensa: 0, chance_porcentagem: 100, descricao: 'Perdeu' },
      ]);
      txNada.personagens.updateMany.mockResolvedValueOnce({ count: 1 });

      const prismaNada = {
        $transaction: vi.fn((cb: (t: typeof txNada) => Promise<unknown>) => cb(txNada)),
      } as unknown as PrismaService;

      const resNada = await new CassinoRepository(prismaNada).executarApostaTransacao(1, 10, 20, (op) => ({
        opcaoSorteada: op[0],
        numeroSorteado: 1,
      }));
      expect(txNada.personagens.update).not.toHaveBeenCalled();
      expect(resNada.moedas_restantes).toBe(80);

      const txMoedas = criarTxMock();
      txMoedas.personagens.findUnique
        .mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 100 })
        .mockResolvedValueOnce({ moedas: 90 });
      txMoedas.cassino.findMany.mockResolvedValueOnce([
        { id: 2, nome: 'Consolação', tipo_recompensa: 'MOEDAS', valor_recompensa: 10, chance_porcentagem: 100, descricao: 'Recupera 10' },
      ]);
      txMoedas.personagens.updateMany.mockResolvedValueOnce({ count: 1 });
      txMoedas.personagens.update.mockResolvedValueOnce({ id: 1, moedas: 90 });

      const prismaMoedas = {
        $transaction: vi.fn((cb: (t: typeof txMoedas) => Promise<unknown>) => cb(txMoedas)),
      } as unknown as PrismaService;

      const resMoedas = await new CassinoRepository(prismaMoedas).executarApostaTransacao(1, 10, 20, (op) => ({
        opcaoSorteada: op[0],
        numeroSorteado: 1,
      }));
      expect(txMoedas.personagens.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { moedas: { increment: 10 } },
      });
      expect(resMoedas.moedas_restantes).toBe(90);
    });

    it('sorteia ITEM não Easter Egg para o inventário ou converte em moedas quando mochila está cheia', async () => {
      const txAdd = criarTxMock();
      txAdd.personagens.findUnique
        .mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 100 })
        .mockResolvedValueOnce({ moedas: 80 });
      txAdd.cassino.findMany.mockResolvedValueOnce([
        { id: 4, nome: 'Sorteio de Item', tipo_recompensa: 'ITEM', valor_recompensa: 0, chance_porcentagem: 100, descricao: 'Item' },
      ]);
      txAdd.personagens.updateMany.mockResolvedValueOnce({ count: 1 });
      txAdd.itens.findMany.mockResolvedValueOnce([
        { id: 5, nome: 'Poção de Vida', preco_moedas: 15, tipo_efeito: 'CURA' },
      ]);
      txAdd.inventario_itens.findMany.mockResolvedValueOnce([{ id: 1, item_id: 2, quantidade: 1 }]);
      txAdd.inventario_itens.create.mockResolvedValueOnce({ id: 2, item_id: 5, quantidade: 1 });

      const prismaAdd = {
        $transaction: vi.fn((cb: (t: typeof txAdd) => Promise<unknown>) => cb(txAdd)),
      } as unknown as PrismaService;

      const resAdd = await new CassinoRepository(prismaAdd).executarApostaTransacao(1, 10, 20, (op) => ({
        opcaoSorteada: op[0],
        numeroSorteado: 1,
      }));
      expect(txAdd.itens.findMany).toHaveBeenCalledWith({
        where: {
          OR: [{ tipo_efeito: null }, { tipo_efeito: { not: 'EASTER_EGG' } }],
        },
      });
      expect(resAdd.item_recebido).toBe('Poção de Vida');

      const txFull = criarTxMock();
      txFull.personagens.findUnique
        .mockResolvedValueOnce({ id: 1, usuario_id: 10, moedas: 100 })
        .mockResolvedValueOnce({ moedas: 95 });
      txFull.cassino.findMany.mockResolvedValueOnce([
        { id: 4, nome: 'Sorteio de Item', tipo_recompensa: 'ITEM', valor_recompensa: 0, chance_porcentagem: 100, descricao: 'Item' },
      ]);
      txFull.personagens.updateMany.mockResolvedValueOnce({ count: 1 });
      txFull.itens.findMany.mockResolvedValueOnce([
        { id: 5, nome: 'Poção de Vida', preco_moedas: 15, tipo_efeito: 'CURA' },
      ]);
      txFull.inventario_itens.findMany.mockResolvedValueOnce([{ id: 1, item_id: 2, quantidade: 2 }]);
      txFull.personagens.update.mockResolvedValueOnce({ id: 1, moedas: 95 });

      const prismaFull = {
        $transaction: vi.fn((cb: (t: typeof txFull) => Promise<unknown>) => cb(txFull)),
      } as unknown as PrismaService;

      const resFull = await new CassinoRepository(prismaFull).executarApostaTransacao(1, 10, 20, (op) => ({
        opcaoSorteada: op[0],
        numeroSorteado: 1,
      }));
      expect(txFull.personagens.update).toHaveBeenCalledWith({
        where: { id: 1 },
        data: { moedas: { increment: 15 } },
      });
      expect(resFull.item_recebido).toBeNull();
      expect(resFull.moedas_restantes).toBe(95);
    });
  });
});
