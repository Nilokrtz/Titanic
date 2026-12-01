import { ItensController } from './itens.controller.js';
import { ItensService } from './itens.service.js';

describe('ItensController', () => {
  const findAll = vi.fn();
  const findOne = vi.fn();
  const service = {
    findAll,
    findOne,
  } as unknown as ItensService;

  const controller = new ItensController(service);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('delega listagem e consulta por ID para ItensService', async () => {
    findAll.mockResolvedValueOnce({ items: [], page: 1, limit: 10, total: 0 });
    findOne.mockResolvedValueOnce({ id: 1, nome: 'Poção' });

    await expect(controller.findAll({ page: 1, limit: 10 })).resolves.toEqual({
      items: [],
      page: 1,
      limit: 10,
      total: 0,
    });
    await expect(controller.findOne(1)).resolves.toEqual({ id: 1, nome: 'Poção' });
  });
});
