import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { tipo_regra_conquista } from '../../generated/prisma/client.js';

export class CreateConquistaDto {
  @ApiProperty({
    type: String,
    maxLength: 50,
    description: 'Nome da conquista',
    example: 'Conquista MegaBrain',
  })
  @IsNotEmpty({ message: 'O nome da conquista é obrigatório' })
  @MaxLength(50, { message: 'O nome da conquista não pode ter mais de 50 caracteres' })
  @IsString({ message: 'O nome deve ser um texto' })
  nome: string;

  @ApiPropertyOptional({
    type: String,
    maxLength: 200,
    description: 'Descrição da conquista',
    example: 'Conquista obtida ao derrotar o Boss sem erros',
  })
  @IsOptional()
  @IsString({ message: 'A descrição deve ser um texto' })
  @MaxLength(200, { message: 'A descrição da conquista não pode ter mais de 200 caracteres' })
  descricao?: string;

  @ApiProperty({
    type: Number,
    description: 'Recompensa da conquista/insígnia/broche',
    example: 999,
  })
  @IsInt({ message: 'A recompensa deve ser um número inteiro' })
  @Min(0, { message: 'A recompensa não pode ser negativa' })
  recompensa: number;

  @ApiPropertyOptional({
    enum: tipo_regra_conquista,
    default: tipo_regra_conquista.VENCER_QUANTIDADE_SALAS,
    description: 'Tipo de regra estruturada que desbloqueia a conquista',
    example: tipo_regra_conquista.VENCER_QUANTIDADE_SALAS,
  })
  @IsOptional()
  @IsEnum(tipo_regra_conquista, { message: 'Tipo de regra de conquista inválido' })
  tipo_regra?: tipo_regra_conquista;

  @ApiPropertyOptional({
    type: Number,
    default: 1,
    minimum: 1,
    description: 'Valor meta da regra (ex: quantidade de moedas ou quantidade de salas vencidas)',
    example: 1,
  })
  @IsOptional()
  @IsInt({ message: 'A meta de valor deve ser um número inteiro' })
  @Min(1, { message: 'A meta de valor deve ser no mínimo 1' })
  meta_valor?: number;

  @ApiPropertyOptional({
    type: Number,
    minimum: 1,
    description: 'ID da sala associada (obrigatório quando tipo_regra for VENCER_SALA)',
    example: 1,
  })
  @IsOptional()
  @IsInt({ message: 'O ID da sala deve ser um número inteiro' })
  @Min(1, { message: 'O ID da sala deve ser maior que zero' })
  sala_id?: number;
}
