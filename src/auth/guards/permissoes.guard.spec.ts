import {
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthRepository } from '../auth.repository.js';
import { PermissoesGuard } from './permissoes.guard.js';

describe('PermissoesGuard', () => {
  const buscarPermissoes = vi.fn();
  const buscarMetadata = vi.fn();
  const repository = {
    buscarPermissoes,
  } as unknown as AuthRepository;
  const reflector = {
    getAllAndOverride: buscarMetadata,
  } as unknown as Reflector;
  const guard = new PermissoesGuard(reflector, repository);

  function contexto(usuarioId?: number): ExecutionContext {
    return {
      getHandler: () => null,
      getClass: () => null,
      switchToHttp: () => ({ getRequest: () => ({ usuarioId }) }),
    } as unknown as ExecutionContext;
  }

  beforeEach(() => {
    buscarPermissoes.mockReset();
    buscarMetadata.mockReset();
    buscarMetadata.mockReturnValue(['GERENCIAR_RANKS']);
  });

  it('permite acesso quando o perfil possui a permissão exigida', async () => {
    buscarPermissoes.mockResolvedValueOnce({
      perfis: {
        perfis_permissoes: [
          { permissoes: { slug: 'GERENCIAR_RANKS' } },
        ],
      },
    });

    await expect(guard.canActivate(contexto(1))).resolves.toBe(true);
    expect(buscarPermissoes).toHaveBeenCalledWith(1);
  });

  it('permite acesso quando a rota não exige permissões', async () => {
    buscarMetadata.mockReturnValueOnce(undefined);

    await expect(guard.canActivate(contexto(1))).resolves.toBe(true);
    expect(buscarPermissoes).not.toHaveBeenCalled();
  });

  it('rejeita requisição sem usuário autenticado', async () => {
    await expect(guard.canActivate(contexto())).rejects.toThrow(
      UnauthorizedException,
    );
    expect(buscarPermissoes).not.toHaveBeenCalled();
  });

  it('rejeita sessão cujo usuário não existe', async () => {
    buscarPermissoes.mockResolvedValueOnce(null);

    await expect(guard.canActivate(contexto(1))).rejects.toThrow(
      UnauthorizedException,
    );
  });

  it('rejeita usuário cujo perfil não possui a permissão exigida', async () => {
    buscarPermissoes.mockResolvedValueOnce({
      perfis: {
        perfis_permissoes: [
          { permissoes: { slug: 'VISUALIZAR_QUESTOES' } },
        ],
      },
    });

    await expect(guard.canActivate(contexto(2))).rejects.toThrow(
      ForbiddenException,
    );
  });
});
