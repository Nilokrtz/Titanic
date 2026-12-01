import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthRepository } from '../auth.repository.js';
import { PERMISSOES_KEY } from '../decorators/permissoes.decorator.js';

type AuthenticatedRequest = {
  usuarioId?: number;
};

@Injectable()
export class PermissoesGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly repository: AuthRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permissoesNecessarias = this.reflector.getAllAndOverride<string[]>(
      PERMISSOES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!permissoesNecessarias || !permissoesNecessarias.length) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    if (!request.usuarioId) {
      throw new UnauthorizedException('Usuário não autenticado.');
    }

    const usuario = await this.repository.buscarPermissoes(request.usuarioId);

    if (!usuario) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    const permissoesUsuario =
      usuario.perfis?.perfis_permissoes.map((item) => item.permissoes.slug) ??
      [];

    const temPermissao = permissoesNecessarias.some((permissao) =>
      permissoesUsuario.includes(permissao),
    );

    if (!temPermissao) {
      throw new ForbiddenException(
        'Você não tem permissão para acessar esta rota.',
      );
    }

    return true;
  }
}
