import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';

export class UsarItemDto {
  @ApiPropertyOptional({
    description: 'ID da sala de desafio (opcional)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  sala_id?: number;

  @ApiPropertyOptional({
    description: 'ID da tentativa de sala (opcional)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  tentativa_id?: number;

  @ApiPropertyOptional({
    description: 'ID da questão atual do quiz (opcional, usado por itens como Cartas e Dica)',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  questao_id?: number;

  @ApiPropertyOptional({
    description: 'Modo de uso para itens de pulo: PULAR_AGORA (pula a questão imediatamente) ou CREDITAR (adiciona pulo à tentativa)',
    enum: ['PULAR_AGORA', 'CREDITAR'],
    example: 'PULAR_AGORA',
  })
  @IsOptional()
  @IsIn(['PULAR_AGORA', 'CREDITAR'])
  modo_pulo?: 'PULAR_AGORA' | 'CREDITAR';
}
