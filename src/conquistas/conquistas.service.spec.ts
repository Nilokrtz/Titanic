import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { tipo_perfil, tipo_regra_conquista } from '../generated/prisma/client.js';
import { ConquistasRepository } from './conquista.repository.js';
import { ConquistasService } from './conquistas.service.js';

describe('ConquistasService', () => {
  const buscarPorNome = vi.fn();
  const buscarPorId = vi.fn();
  const buscarSalaPorId = vi.fn();
  const buscarUsuarioComPerfil = vi.fn();
  const criar = vi.fn();
  const atualizar = vi.fn();
  const remover = vi.fn();
  const listarComPaginacao = vi.fn();
  const buscarProgressoPersonagem = vi.fn();

  const repository = {
    buscarPorNome,
    buscarPorId,
    buscarSalaPorId,
    buscarUsuarioComPerfil,
    criar,
    atualizar,
    remover,
    listarComPaginacao,
    buscarProgressoPersonagem,
  } as unknown as ConquistasRepository;

  const service = new ConquistasService(repository);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('exige sala_id ao criar conquista do tipo VENCER_SALA', async () => {
    buscarPorNome.mockResolvedValueOnce(null);

    await expect(
      service.create({
        nome: 'Sala X',
        recompensa: 50,
        tipo_regra: tipo_regra_conquista.VENCER_SALA,
      }),
    ).rejects.toThrow(BadRequestException);
  });

  it('impede atualizar conquista para nome já existente em outro registro', async () => {
    buscarPorId.mockResolvedValueOnce({
      id: 1,
      nome: 'Original',
      tipo_regra: tipo_regra_conquista.ACUMULAR_MOEDAS,
      sala_id: null,
    });
    buscarPorNome.mockResolvedValueOnce({ id: 2, nome: 'Duplicada' });

    await expect(service.update(1, { nome: 'Duplicada' })).rejects.toThrow(BadRequestException);
  });

  it('lança NotFoundException se personagem não existir ao consultar progresso', async () => {
    buscarProgressoPersonagem.mockResolvedValueOnce({
      personagem: null,
      tentativas: [],
      todasConquistas: [],
      todasSalas: [],
    });

    await expect(service.verificarProgresso(99, 10)).rejects.toThrow(NotFoundException);
  });

  it('bloqueia aluno que tenta ver progresso de personagem de outro usuário, mas permite monitor', async () => {
    buscarProgressoPersonagem.mockResolvedValueOnce({
      personagem: { id: 1, usuario_id: 10, nome: 'Hero', moedas: 0 },
      tentativas: [],
      todasConquistas: [],
      todasSalas: [],
    });
    buscarUsuarioComPerfil.mockResolvedValueOnce({
      perfis: { nome: tipo_perfil.ALUNO },
    });

    await expect(service.verificarProgresso(1, 20)).rejects.toThrow(ForbiddenException);

    buscarProgressoPersonagem.mockResolvedValueOnce({
      personagem: { id: 1, usuario_id: 10, nome: 'Hero', moedas: 0 },
      tentativas: [],
      todasConquistas: [],
      todasSalas: [],
    });
    buscarUsuarioComPerfil.mockResolvedValueOnce({
      perfis: { nome: tipo_perfil.MONITOR },
    });

    const resultado = await service.verificarProgresso(1, 20);
    expect(resultado.personagem).toBe('Hero');
  });

  it('avalia todas as 5 regras estruturadas mesmo quando nomes das salas, chefes e conquistas são renomeados', async () => {
    buscarProgressoPersonagem.mockResolvedValueOnce({
      personagem: { id: 1, usuario_id: 10, nome: 'Hero', moedas: 400 },
      tentativas: [
        { sala_id: 11, status: 'VITORIA', erros: 0 },
        { sala_id: 22, status: 'VITORIA', erros: 0 },
      ],
      todasSalas: [
        { id: 11, numero_sala: 1, nome: 'Sala Renomeada Alpha', chefe_nome: 'Chefe Z' },
        { id: 22, numero_sala: 2, nome: 'Sala Renomeada Omega', chefe_nome: 'Professor X' },
      ],
      todasConquistas: [
        {
          id: 1,
          nome: 'Conquista A Renomeada',
          descricao: 'D1',
          recompensa: 50,
          tipo_regra: tipo_regra_conquista.VENCER_SALA,
          meta_valor: 1,
          sala_id: 11,
        },
        {
          id: 2,
          nome: 'Conquista B Renomeada',
          descricao: 'D2',
          recompensa: 150,
          tipo_regra: tipo_regra_conquista.VENCER_ULTIMA_SALA,
          meta_valor: 1,
          sala_id: null,
        },
        {
          id: 3,
          nome: 'Conquista C Renomeada',
          descricao: 'D3',
          recompensa: 300,
          tipo_regra: tipo_regra_conquista.ZERO_ERROS,
          meta_valor: 1,
          sala_id: null,
        },
        {
          id: 4,
          nome: 'Conquista D Renomeada',
          descricao: 'D4',
          recompensa: 150,
          tipo_regra: tipo_regra_conquista.ACUMULAR_MOEDAS,
          meta_valor: 350,
          sala_id: null,
        },
        {
          id: 5,
          nome: 'Conquista E Renomeada',
          descricao: 'D5',
          recompensa: 100,
          tipo_regra: tipo_regra_conquista.VENCER_QUANTIDADE_SALAS,
          meta_valor: 2,
          sala_id: null,
        },
      ],
    });

    const resultado = await service.verificarProgresso(1, 10);

    expect(resultado.salas_vencidas).toBe(2);
    expect(resultado.total_erros).toBe(0);
    expect(resultado.conquistas.every((c) => c.progresso && c.status === 'DESBLOQUEADA')).toBe(true);
  });

  it('mantém ZERO_ERROS bloqueada se houver qualquer erro registrado', async () => {
    buscarProgressoPersonagem.mockResolvedValueOnce({
      personagem: { id: 1, usuario_id: 10, nome: 'Hero', moedas: 100 },
      tentativas: [{ sala_id: 22, status: 'VITORIA', erros: 1 }],
      todasSalas: [{ id: 22, numero_sala: 2 }],
      todasConquistas: [
        {
          id: 3,
          nome: 'Sem Erros',
          descricao: 'D3',
          recompensa: 300,
          tipo_regra: tipo_regra_conquista.ZERO_ERROS,
          meta_valor: 1,
          sala_id: null,
        },
      ],
    });

    const resultado = await service.verificarProgresso(1, 10);
    expect(resultado.conquistas[0].status).toBe('BLOQUEADA');
  });
});
