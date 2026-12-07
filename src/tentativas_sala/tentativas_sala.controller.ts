import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiBody, ApiCreatedResponse, ApiForbiddenResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import type { Request } from 'express';
import { Permissoes } from '../auth/decorators/permissoes.decorator.js';
import { AutenticacaoGuard } from '../auth/guards/autenticacao.guard.js';
import { PermissoesGuard } from '../auth/guards/permissoes.guard.js';
import { CreateTentativasDto } from './dto/create-tentativas_sala.dto.js';
import { UpdateTentativasDto } from './dto/update-tentativas_sala.dto.js';
import { FindTentativasQueryDto } from './dto/find-tentativas-query.dto.js';
import { ResponderTentativaDto } from './dto/responder-tentativa.dto.js';
import { TentativasSalaService } from './tentativas_sala.service.js';

@ApiTags('Tentativas Sala')
@Controller('tentativas')
export class TentativasSalaController {
  constructor(private readonly tentativasSalaService: TentativasSalaService) {}

  @Post()
  @UseGuards(AutenticacaoGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Registra/inicia uma nova tentativa em uma sala' })
  @ApiBody({ type: CreateTentativasDto })
  @ApiCreatedResponse({ description: 'Tentativa registrada com sucesso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos, ranking insuficiente ou sala já concluída.' })
  @ApiNotFoundResponse({ description: 'Personagem ou Sala de desafio não encontrada.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({ description: 'O personagem não pertence ao usuário autenticado.' })
  create(@Body() data: CreateTentativasDto, @Req() requisicao: Request & { usuarioId: number }) {
    return this.tentativasSalaService.create(data, requisicao.usuarioId);
  }

  @Get()
  @UseGuards(AutenticacaoGuard, PermissoesGuard)
  @Permissoes('VISUALIZAR_TENTATIVAS')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Lista o histórico de tentativas com paginação e filtros' })
  @ApiOkResponse({ description: 'Lista paginada de tentativas retornada com sucesso.' })
  @ApiBadRequestResponse({ description: 'Parâmetros de filtro ou paginação inválidos.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  findAll(@Query() filtros: FindTentativasQueryDto) {
    return this.tentativasSalaService.findAll(filtros);
  }

  @Get(':id')
  @UseGuards(AutenticacaoGuard, PermissoesGuard)
  @Permissoes('VISUALIZAR_TENTATIVAS')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Consulta os detalhes de uma tentativa pelo ID' })
  @ApiParam({ name: 'id', type: Number, description: 'ID da tentativa' })
  @ApiOkResponse({ description: 'Tentativa encontrada.' })
  @ApiNotFoundResponse({ description: 'Tentativa não encontrada.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.tentativasSalaService.findById(id);
  }

  @Patch(':id')
  @UseGuards(AutenticacaoGuard, PermissoesGuard)
  @Permissoes('GERENCIAR_TENTATIVAS')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Atualiza dados/status de uma tentativa' })
  @ApiParam({ name: 'id', type: Number, description: 'ID da tentativa' })
  @ApiOkResponse({ description: 'Tentativa atualizada com sucesso.' })
  @ApiBadRequestResponse({ description: 'Dados inválidos.' })
  @ApiNotFoundResponse({ description: 'Tentativa, Personagem ou Sala não encontrada.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({ description: 'Acesso negado: Perfil sem permissão.' })
  update(@Param('id', ParseIntPipe) id: number, @Body() data: UpdateTentativasDto) {
    return this.tentativasSalaService.update(id, data);
  }

  @Delete(':id')
  @UseGuards(AutenticacaoGuard, PermissoesGuard)
  @Permissoes('GERENCIAR_TENTATIVAS')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Remove um registro de tentativa (Apenas Professores/Admins)' })
  @ApiParam({ name: 'id', type: Number, description: 'ID da tentativa' })
  @ApiOkResponse({ description: 'Tentativa removida com sucesso.' })
  @ApiNotFoundResponse({ description: 'Tentativa não encontrada.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({ description: 'Acesso negado: Perfil sem permissão.' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tentativasSalaService.remove(id);
  }

  @Post('responder')
  @UseGuards(AutenticacaoGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Usuário manda uma resposta' })
  @ApiCreatedResponse({ description: 'Resposta enviada com sucesso.' })
  responder( @Body() dto: ResponderTentativaDto, @Req() requisicao: Request & { usuarioId: number }) {
    return this.tentativasSalaService.respostaUsuario(dto, requisicao.usuarioId);
  }

  @Post(':id/pular')
  @UseGuards(AutenticacaoGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Pula a questão atual usando um pulo disponível na tentativa' })
  @ApiParam({ name: 'id', type: Number, description: 'ID da tentativa' })
  @ApiOkResponse({ description: 'Questão pulada com sucesso.' })
  @ApiBadRequestResponse({ description: 'Tentativa encerrada ou sem pulos restantes.' })
  @ApiUnauthorizedResponse({ description: 'Token ausente ou inválido.' })
  @ApiForbiddenResponse({ description: 'Essa tentativa não pertence ao usuário autenticado.' })
  @ApiNotFoundResponse({ description: 'Tentativa não encontrada.' })
  pularQuestao(
    @Param('id', ParseIntPipe) id: number,
    @Req() requisicao: Request & { usuarioId: number },
  ) {
    return this.tentativasSalaService.pularQuestao(id, requisicao.usuarioId);
  }
}