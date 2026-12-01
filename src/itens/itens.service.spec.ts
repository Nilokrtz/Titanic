import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RedisCacheService } from '../common/redis-cache.service.js';
import { ItensRepository } from './itens.repository.js';
import { ItensService } from './itens.service.js';

describe('ItensService', () => {
  const criar = vi.fn();
  const listarComPaginacao = vi.fn();
  const buscarPorId = vi.fn();
  const atualizar = vi.fn();
  const remover = vi.fn();
  const contarEmInventarios = vi.fn();
  const limpar = vi.fn();
  const consultar = vi.fn();

  const repository = {
    criar,
    listarComPaginacao,
    buscarPorId,
    atualizar,
    remover,
    contarEmInventarios,
  } as unknown as ItensRepository;

  const cache = {
    limpar,
    consultar,
  } as unknown as RedisCacheService;

  const service = new ItensService(repository, cache);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('cria item e invalida cache de listagem', async () => {
    criar.mockResolvedValueOnce({ id: 1, nome: 'Poção', preco_moedas: 15 });

    const resultado = await service.create({ nome: 'Poção', preco_moedas: 15 });

    expect(limpar).toHaveBeenCalledWith('itens:lista:');
    expect(resultado.id).toBe(1);
  });

  it('lança NotFoundException quando item não existe', async () => {
    buscarPorId.mockResolvedValueOnce(null);

    await expect(service.findOne(99)).rejects.toThrow(NotFoundException);
  });

  it('impede excluir item lendário EASTER_EGG ou item presente em inventários', async () => {
    buscarPorId.mockResolvedValueOnce({ id: 1, tipo_efeito: 'EASTER_EGG' });
    await expect(service.remove(1)).rejects.toThrow(BadRequestException);

    buscarPorId.mockResolvedValueOnce({ id: 2, tipo_efeito: 'CURA' });
    contarEmInventarios.mockResolvedValueOnce(3);
    await expect(service.remove(2)).rejects.toThrow(BadRequestException);
  });

  it('remove item livre e limpa cache', async () => {
    buscarPorId.mockResolvedValueOnce({ id: 2, tipo_efeito: 'CURA' });
    contarEmInventarios.mockResolvedValueOnce(0);
    remover.mockResolvedValueOnce({ id: 2 });

    const resultado = await service.remove(2);

    expect(remover).toHaveBeenCalledWith(2);
    expect(limpar).toHaveBeenCalledWith('itens:lista:');
    expect(resultado).toEqual({ mensagem: 'Item removido com sucesso.' });
  });
});
