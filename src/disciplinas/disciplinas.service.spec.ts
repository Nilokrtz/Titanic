import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RedisCacheService } from '../common/redis-cache.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DisciplinasRepository } from './disciplinas.repository.js';
import { DisciplinasService } from './disciplinas.service.js';

describe('DisciplinasService', () => {
  const criar = vi.fn();
  const listarComPaginacao = vi.fn();
  const buscarPorId = vi.fn();
  const buscarPorNome = vi.fn();
  const atualizar = vi.fn();
  const contarSalasVinculadas = vi.fn();
  const remover = vi.fn();
  const limpar = vi.fn();
  const consultar = vi.fn((_chave: string, fn: () => Promise<unknown>) => fn());

  const repository = {
    criar,
    listarComPaginacao,
    buscarPorId,
    buscarPorNome,
    atualizar,
    contarSalasVinculadas,
    remover,
  } as unknown as DisciplinasRepository;

  const cache = {
    limpar,
    consultar,
  } as unknown as RedisCacheService;

  const service = new DisciplinasService(repository, cache);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('mantém o delegate disciplinas acessível no PrismaService', () => {
    process.env.DATABASE_URL ??= 'postgresql://postgres:root@localhost:5432/rpg_academico';
    const prisma = new PrismaService();

    expect(prisma.disciplinas).toBeDefined();
    expect(typeof prisma.disciplinas.findMany).toBe('function');
  });

  it('lista disciplinas com paginação usando cache', async () => {
    listarComPaginacao.mockResolvedValueOnce({
      dados: [{ id: 1, nome: 'Back-end', ativo: true }],
      total: 1,
    });

    const resultado = await service.findAll({ page: 1, limit: 10 });

    expect(resultado).toEqual({
      dados: [{ id: 1, nome: 'Back-end', ativo: true }],
      total: 1,
      page: 1,
      limit: 10,
      totalPaginas: 1,
    });
  });

  it('impede cadastro com nome duplicado e remoção com salas vinculadas', async () => {
    buscarPorNome.mockResolvedValueOnce({ id: 1, nome: 'Back-end' });
    await expect(service.create({ nome: 'Back-end' })).rejects.toThrow(BadRequestException);

    buscarPorId.mockResolvedValueOnce({ id: 1, nome: 'Back-end' });
    contarSalasVinculadas.mockResolvedValueOnce(2);
    await expect(service.remove(1)).rejects.toThrow(BadRequestException);
  });

  it('lança NotFoundException ao buscar disciplina inexistente', async () => {
    buscarPorId.mockResolvedValueOnce(null);

    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });
});
