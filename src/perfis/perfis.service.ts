import { Injectable, NotFoundException } from '@nestjs/common';
import { ListarPerfisDto } from './dto/listar-perfis.dto.js';
import { ListarPerfisRespostaDto } from './dto/listar-perfis-resposta.dto.js';
import { PerfilRespostaDto } from './dto/perfil-resposta.dto.js';
import { UpdatePerfiDto } from './dto/update-perfi.dto.js';
import { PerfisRepository } from './perfis.repository.js';
import { PermissoesRepository } from '../permissoes/permissoes.repository.js';
import { AdicionarPermissaoPerfilDto } from './dto/adicionar-permissao-perfil.dto.js';
import { FindPermissoesQueryDto } from '../permissoes/dto/find-permissoes-query.dto.js';


@Injectable()
export class PerfisService {
  constructor(
    private readonly repository: PerfisRepository,
    private readonly permissoesRepository: PermissoesRepository,
  ) {}

  findAll(filtros: ListarPerfisDto): Promise<ListarPerfisRespostaDto> {
    return this.repository.listar(filtros);
  }

  async findOne(id: number): Promise<PerfilRespostaDto> {
    const perfil = await this.repository.buscarPorId(id);

    if (!perfil) {
      throw new NotFoundException('Perfil não encontrado.');
    }

    return perfil;
  }

  async update(
    id: number,
    atualizacao: UpdatePerfiDto,
  ): Promise<PerfilRespostaDto> {
    const perfil = await this.repository.buscarPorId(id);

    if (!perfil) {
      throw new NotFoundException('Perfil não encontrado.');
    }

    return this.repository.atualizarDescricao(id, atualizacao.descricao);
  }

  async listarPermissoes(id: number, query: FindPermissoesQueryDto) {
    const perfil = await this.repository.buscarPorId(id);
    if (!perfil) {
      throw new NotFoundException(`Perfil com ID ${id} não encontrado.`);
    }

    return this.repository.listarPermissoesDoPerfil(id, query);
  }

  async adicionarPermissao(id: number, dto: AdicionarPermissaoPerfilDto) {
    const perfil = await this.repository.buscarPorId(id);
    if (!perfil) {
      throw new NotFoundException(`Perfil com ID ${id} não encontrado.`);
    }

    const permissao = await this.permissoesRepository.buscarPorId(dto.permissaoId);
    if (!permissao) {
      throw new NotFoundException(`Permissão com ID ${dto.permissaoId} não encontrada.`);
    }

    return this.repository.adicionarPermissao(id, dto.permissaoId);
  }

  async removerPermissao(perfilId: number, permissaoId: number) {
    const perfil = await this.repository.buscarPorId(perfilId);
    if (!perfil) {
      throw new NotFoundException(`Perfil com ID ${perfilId} não encontrado.`);
    }

    const permissao = await this.permissoesRepository.buscarPorId(permissaoId);
    if (!permissao) {
      throw new NotFoundException(`Permissão com ID ${permissaoId} não encontrada.`);
    }

    return this.repository.removerPermissao(perfilId, permissaoId);
  }
}
