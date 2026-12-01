import type { Request } from 'express';
import { CassinoController } from './cassino.controller.js';
import { CassinoService } from './cassino.service.js';

describe('CassinoController', () => {
  const apostar = vi.fn();
  const findAll = vi.fn();
  const service = {
    apostar,
    findAll,
  } as unknown as CassinoService;

  const controller = new CassinoController(service);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('repassa personagemId, usuarioId do token e dto de aposta para o service', async () => {
    apostar.mockResolvedValueOnce({ personagem_id: 7, moedas_restantes: 120 });

    const req = { usuarioId: 42 } as Request & { usuarioId: number };
    const resultado = await controller.apostar(7, req, { valor_aposta: 30 });

    expect(apostar).toHaveBeenCalledWith(7, 42, { valor_aposta: 30 });
    expect(resultado).toEqual({ personagem_id: 7, moedas_restantes: 120 });
  });
});
