import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { TentativasSalaRepository } from './tentativas_sala.repository.js';
import { TentativasSalaService } from './tentativas_sala.service.js';

describe('TentativasSalaService', () => {
  const buscarPorId = vi.fn();
  const buscarPersonagemPorTentativaId = vi.fn();
  const buscarSalaPorTentativaId = vi.fn();
  const buscarProximaQuestao = vi.fn();
  const atualizar = vi.fn();
  const atualizarPersonagem = vi.fn();
  const finalizarTentativa = vi.fn();

  const repository = {
    buscarPorId,
    buscarPersonagemPorTentativaId,
    buscarSalaPorTentativaId,
    buscarProximaQuestao,
    atualizar,
    atualizarPersonagem,
    finalizarTentativa,
  } as unknown as TentativasSalaRepository;

  const service = new TentativasSalaService(repository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('pula para a próxima questão sem expor resposta_correta', async () => {
    buscarPorId.mockResolvedValueOnce({
      id: 1,
      status: 'EM_ANDAMENTO',
      questao_atual_id: 10,
      pulos_restantes: 1,
    });
    buscarPersonagemPorTentativaId.mockResolvedValueOnce({
      id: 2,
      usuario_id: 10,
      xp_atual: 0,
      moedas: 60,
    });
    buscarSalaPorTentativaId.mockResolvedValueOnce({
      id: 1,
      xp_recompensa: 100,
      moedas_recompensa: 50,
    });
    buscarProximaQuestao.mockResolvedValueOnce({
      id: 11,
      sala_id: 1,
      topico_atributo: 'back_end',
      enunciado: 'Questão seguinte',
      opcao_a: 'A',
      opcao_b: 'B',
      opcao_c: 'C',
      opcao_d: 'D',
      resposta_correta: 'A',
      dica_texto: 'Dica',
    });

    const resultado = await service.pularQuestao(1, 10);

    expect(atualizar).toHaveBeenCalledWith(1, {
      questao_atual_id: 11,
      pulos_restantes: 0,
    });
    expect(resultado.pulos_restantes).toBe(0);
    expect(resultado.status).toBe('EM_ANDAMENTO');
    expect(resultado.proxima_questao).not.toHaveProperty('resposta_correta');
  });

  it('finaliza com VITORIA e concede recompensas ao pular a última questão', async () => {
    buscarPorId.mockResolvedValueOnce({
      id: 1,
      status: 'EM_ANDAMENTO',
      questao_atual_id: 15,
      pulos_restantes: 1,
    });
    buscarPersonagemPorTentativaId.mockResolvedValueOnce({
      id: 2,
      usuario_id: 10,
      xp_atual: 20,
      moedas: 10,
    });
    buscarSalaPorTentativaId.mockResolvedValueOnce({
      id: 1,
      xp_recompensa: 100,
      moedas_recompensa: 50,
    });
    buscarProximaQuestao.mockResolvedValueOnce(null);

    const resultado = await service.pularQuestao(1, 10);

    expect(atualizar).toHaveBeenCalledWith(1, {
      status: 'VITORIA',
      pulos_restantes: 0,
    });
    expect(atualizarPersonagem).toHaveBeenCalledWith(2, 120, 60, 2);
    expect(finalizarTentativa).toHaveBeenCalledWith(1);
    expect(resultado.status).toBe('VITORIA');
    expect(resultado.proxima_questao).toBeNull();
  });

  it('bloqueia pularQuestao quando não há pulos restantes ou quando não é dono', async () => {
    buscarPorId.mockResolvedValueOnce({
      id: 1,
      status: 'EM_ANDAMENTO',
      questao_atual_id: 10,
      pulos_restantes: 0,
    });
    buscarPersonagemPorTentativaId.mockResolvedValueOnce({ id: 2, usuario_id: 10 });
    buscarSalaPorTentativaId.mockResolvedValueOnce({ id: 1 });

    await expect(service.pularQuestao(1, 10)).rejects.toThrow(BadRequestException);

    buscarPorId.mockResolvedValueOnce({
      id: 1,
      status: 'EM_ANDAMENTO',
      questao_atual_id: 10,
      pulos_restantes: 1,
    });
    buscarPersonagemPorTentativaId.mockResolvedValueOnce({ id: 2, usuario_id: 99 });
    buscarSalaPorTentativaId.mockResolvedValueOnce({ id: 1 });

    await expect(service.pularQuestao(1, 10)).rejects.toThrow(ForbiddenException);
  });
});
