import { NotFoundException } from '@nestjs/common';
import { PermissoesRepository } from '../permissoes/permissoes.repository.js';
import { PerfisRepository } from './perfis.repository.js';
import { PerfisService } from './perfis.service.js';

describe('PerfisService', () => {
  const buscarPerfil = vi.fn();
  const atualizarPerfil = vi.fn();
  const listarPermissoesDoPerfil = vi.fn();
  const repository = {
    buscarPorId: buscarPerfil,
    atualizarDescricao: atualizarPerfil,
    listarPermissoesDoPerfil,
  } as unknown as PerfisRepository;
  const permissoesRepository = {
    buscarPorId: vi.fn(),
  } as unknown as PermissoesRepository;
  const service = new PerfisService(repository, permissoesRepository);

  beforeEach(() => {
    buscarPerfil.mockReset();
    atualizarPerfil.mockReset();
    listarPermissoesDoPerfil.mockReset();
  });

  it('atualiza somente a descrição do perfil', async () => {
    buscarPerfil.mockResolvedValueOnce({ id: 3 });
    atualizarPerfil.mockResolvedValueOnce({
      id: 3,
      nome: 'ALUNO',
      descricao: 'Perfil de aluno',
    });

    await expect(
      service.update(3, { descricao: 'Perfil de aluno' }),
    ).resolves.toEqual({
      id: 3,
      nome: 'ALUNO',
      descricao: 'Perfil de aluno',
    });
    expect(atualizarPerfil).toHaveBeenCalledWith(3, 'Perfil de aluno');
  });

  it('informa quando o perfil não existe', async () => {
    buscarPerfil.mockResolvedValueOnce(null);

    await expect(
      service.update(99, { descricao: 'Perfil de aluno' }),
    ).rejects.toThrow(NotFoundException);
    expect(atualizarPerfil).not.toHaveBeenCalled();
  });

  it('lista permissões do perfil com paginação e filtros', async () => {
    buscarPerfil.mockResolvedValueOnce({ id: 1, nome: 'ADMIN_PROFESSOR' });
    listarPermissoesDoPerfil.mockResolvedValueOnce({
      items: [{ id: 1, slug: 'GERENCIAR_RANKS', descricao: 'Gerenciar ranks' }],
      total: 1,
      page: 1,
      limit: 10,
    });

    await expect(
      service.listarPermissoes(1, { page: 1, limit: 10, slug: 'RANK' }),
    ).resolves.toEqual({
      items: [{ id: 1, slug: 'GERENCIAR_RANKS', descricao: 'Gerenciar ranks' }],
      total: 1,
      page: 1,
      limit: 10,
    });
    expect(listarPermissoesDoPerfil).toHaveBeenCalledWith(1, {
      page: 1,
      limit: 10,
      slug: 'RANK',
    });
  });

  it('lança erro ao listar permissões de perfil inexistente', async () => {
    buscarPerfil.mockResolvedValueOnce(null);

    await expect(
      service.listarPermissoes(99, { page: 1, limit: 10 }),
    ).rejects.toThrow(NotFoundException);
    expect(listarPermissoesDoPerfil).not.toHaveBeenCalled();
  });
});
