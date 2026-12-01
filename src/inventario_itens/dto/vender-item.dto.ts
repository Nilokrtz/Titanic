import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Min } from 'class-validator';

export class VenderItemDto {
  @ApiPropertyOptional({
    description: 'ID do item no catálogo a ser vendido do inventário',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  item_id?: number;

  @ApiPropertyOptional({
    description: 'ID do registro no inventário do personagem',
    example: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  inventario_id?: number;

  @ApiPropertyOptional({
    description: 'Quantidade de unidades a serem vendidas (padrão: 1)',
    example: 1,
    default: 1,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantidade?: number = 1;
}
