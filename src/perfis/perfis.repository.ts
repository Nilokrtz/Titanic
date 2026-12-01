import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { ListarPerfisDto } from './dto/listar-perfis.dto.js';
import { ListarPerfisRespostaDto } from './dto/listar-perfis-resposta.dto.js';
import { FindPermissoesQueryDto } from '../permissoes/dto/find-permissoes-query.dto.js';

@Injectable()
export class PerfisRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listar(filtros: ListarPerfisDto): Promise<ListarPerfisRespostaDto> {
    const condicoes: Prisma.perfisWhereInput = {};

    if (filtros.nome) {
      condicoes.nome = filtros.nome;
    }

    if (filtros.descricao) {
      condicoes.descricao = {
        contains: filtros.descricao,
        mode: 'insensitive',
      };
    }

    const total = await this.prisma.perfis.count({ where: condicoes });
    const perfis = await this.prisma.perfis.findMany({
      where: condicoes,
      select: { id: true, nome: true, descricao: true },
      orderBy: { id: 'asc' },
      skip: (filtros.page - 1) * filtros.limit,
      take: filtros.limit,
    });

    return {
      items: perfis,
      page: filtros.page,
      limit: filtros.limit,
      total,
    };
  }

  buscarPorId(id: number) {
    return this.prisma.perfis.findUnique({
      where: { id },
      select: { id: true, nome: true, descricao: true },
    });
  }

  atualizarDescricao(id: number, descricao: string) {
    return this.prisma.perfis.update({
      where: { id },
      data: { descricao },
      select: { id: true, nome: true, descricao: true },
    });
  }

  async listarPermissoesDoPerfil(
    perfilId: number,
    query: FindPermissoesQueryDto,
  ) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const where: Prisma.permissoesWhereInput = {
      perfis_permissoes: {
        some: { perfil_id: perfilId },
      },
    };

    if (query.slug) {
      where.slug = {
        contains: query.slug,
        mode: 'insensitive',
      };
    }

    if (query.descricao) {
      where.descricao = {
        contains: query.descricao,
        mode: 'insensitive',
      };
    }

    const [total, items] = await Promise.all([
      this.prisma.permissoes.count({ where }),
      this.prisma.permissoes.findMany({
        where,
        orderBy: { id: 'asc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return {
      items,
      total,
      page,
      limit,
    };
  }

  async adicionarPermissao(perfilId: number, permissaoId: number) {
  return this.prisma.perfis_permissoes.create({
    data: {
      perfil_id: perfilId,       
      permissao_id: permissaoId, 
    },
  });
}

async removerPermissao(perfilId: number, permissaoId: number) {
    return this.prisma.perfis_permissoes.deleteMany({
      where: {
        perfil_id: perfilId,       
        permissao_id: permissaoId, 
      },
    });
  }
  
}
