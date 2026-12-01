import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsNotEmpty, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';

export const TIPOS_RECOMPENSA_CASSINO = ['NADA', 'MOEDAS', 'MULTIPLICADOR', 'ITEM'] as const;
export type TipoRecompensaCassino = (typeof TIPOS_RECOMPENSA_CASSINO)[number];

export class CreateCassinoDto {
  @ApiProperty({
    type: String,
    maxLength: 50,
    description: 'Nome da opção na roleta',
    example: 'Dobro de moedas',
  })
  @IsNotEmpty({ message: 'O nome da opção é obrigatório' })
  @MaxLength(50, { message: 'O nome não pode ter mais de 50 caracteres' })
  @IsString({ message: 'O nome deve ser um texto' })
  nome: string;

  @ApiProperty({
    type: String,
    enum: TIPOS_RECOMPENSA_CASSINO,
    maxLength: 20,
    description: 'Tipo da recompensa concedida',
    example: 'MULTIPLICADOR',
  })
  @IsNotEmpty({ message: 'O tipo da recompensa é obrigatório' })
  @MaxLength(20, { message: 'O tipo da recompensa não pode exceder 20 caracteres' })
  @IsString({ message: 'O tipo de recompensa deve ser um texto' })
  @IsIn(TIPOS_RECOMPENSA_CASSINO, {
    message: `O tipo de recompensa deve ser um dos seguintes: ${TIPOS_RECOMPENSA_CASSINO.join(', ')}`,
  })
  tipo_recompensa: TipoRecompensaCassino;

  @ApiPropertyOptional({
    type: Number,
    description: 'Quantidade de moedas ganhas ou fator multiplicador (quando tipo_recompensa = MULTIPLICADOR)',
    example: 2,
  })
  @IsOptional()
  @IsInt({ message: 'O valor da recompensa deve ser um número inteiro' })
  @Min(0, { message: 'O valor da recompensa não pode ser negativo' })
  valor_recompensa?: number;

  @ApiProperty({
    type: Number,
    description: 'Porcentagem da chance desta opção na roleta',
    example: 15,
  })
  @IsNotEmpty({ message: 'A chance da porcentagem é obrigatória' })
  @IsInt({ message: 'A chance da porcentagem deve ser um número inteiro' })
  @Min(1, { message: 'A chance mínima é de 1%' })
  @Max(100, { message: 'A chance máxima é de 100%' })
  chance_porcentagem: number;

  @ApiPropertyOptional({
    type: String,
    maxLength: 200,
    description: 'Descrição da opção sorteada',
    example: 'Dobra o valor apostado',
  })
  @IsOptional()
  @IsString({ message: 'A descrição deve ser um texto' })
  @MaxLength(200, { message: 'A descrição não pode ter mais de 200 caracteres' })
  descricao?: string;
}
