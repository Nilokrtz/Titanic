import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';

export class ApostarCassinoDto {
  @ApiPropertyOptional({
    type: Number,
    description: 'Quantidade de moedas apostadas (padrão: 20)',
    default: 20,
    minimum: 1,
    example: 20,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'O valor da aposta deve ser um número inteiro' })
  @Min(1, { message: 'O valor mínimo da aposta é 1 moeda' })
  valor_aposta?: number = 20;
}
