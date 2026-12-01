import type { Request } from 'express';
import { InventarioItensController } from './inventario_itens.controller.js';
import { InventarioItensService } from './inventario_itens.service.js';

describe('InventarioItensController', () => {
  const listarMochila = vi.fn();
  const findOne = vi.fn();
  const descartarItem = vi.fn();
  const service = {
    listarMochila,
    findOne,
    descartarItem,
  } as unknown as InventarioItensService;

  const controller = new InventarioItensController(service);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('repassa usuarioId em listarMochila, findOne e descartarItem', async () => {
    const req = { usuarioId: 10 } as Request & { usuarioId: number };
    listarMochila.mockResolvedValueOnce({ items: [], page: 1, limit: 10, total: 0 });
    findOne.mockResolvedValueOnce({ id: 2 });
    descartarItem.mockResolvedValueOnce({ moedas_atuais: 90 });

    await expect(controller.listarMochila(1, { page: 1, limit: 10 }, req)).resolves.toEqual({
      items: [],
      page: 1,
      limit: 10,
      total: 0,
    });
    await expect(controller.findOne(1, 2, req)).resolves.toEqual({ id: 2 });
    await expect(controller.descartarItem(1, 2, req)).resolves.toEqual({ moedas_atuais: 90 });

    expect(listarMochila).toHaveBeenCalledWith(1, { page: 1, limit: 10 }, 10);
    expect(findOne).toHaveBeenCalledWith(1, 2, 10);
    expect(descartarItem).toHaveBeenCalledWith(1, 2, 10);
  });
});
