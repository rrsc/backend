import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsBoolean, IsOptional, IsUUID, Min, IsEnum } from 'class-validator';

export class CreateProductDto {
  @ApiProperty({ description: 'Nombre del producto' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Descripción del producto' })
  @IsString()
  description: string;

  @ApiProperty({ description: 'Precio del producto' })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ description: 'Stock inicial' })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({ description: 'ID del tipo de producto' })
  @IsUUID()
  productTypeId: string;

  @ApiPropertyOptional({ description: 'Producto activo' })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
