import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { tipo_perfil } from '../generated/prisma/client.js';
import { InventarioItensRepository } from './inventario_itens.repository.js';
import { InventarioItensService } from './inventario_itens.service.js';

describe('InventarioItensService (listagem, consulta e descarte)', () => {
  const buscarPersonagemPorId = vi.fn();
  const buscarUsuarioComPerfil = vi.fn();
  const buscarPorIdEPersonagem = vi.fn();
  const listarMochilaPaginada = vi.fn();
  const salvarVendaTransacao = vi.fn();

  const repository = {
    buscarPersonagemPorId,
    buscarUsuarioComPerfil,
    buscarPorIdEPersonagem,
    listarMochilaPaginada,
    salvarVendaTransacao,
  } as unknown as InventarioItensRepository;

  const service = new InventarioItensService(repository);

  beforeEach(() => {
    vi.clearAllMocks();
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
});
