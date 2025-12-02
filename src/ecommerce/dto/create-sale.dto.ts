import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, IsNumber, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class SaleItemDto {
  @ApiProperty({ description: 'ID del producto' })
  @IsString()
  productId: string;

  @ApiProperty({ description: 'Cantidad' })
  @IsNumber()
  quantity: number;

  @ApiProperty({ description: 'Precio unitario' })
  @IsNumber()
  unitPrice: number;

  @ApiProperty({ description: 'Subtotal (calculado automáticamente)', required: false })
  @IsOptional()
  @IsNumber()
  subtotal?: number;
}

export class CreateSaleDto {
  @ApiProperty({ description: 'ID del cliente' })
  @IsString()
  customerId: string;

  @ApiProperty({ description: 'Items de la venta' })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SaleItemDto)
  items: SaleItemDto[];

  @ApiProperty({ description: 'Fecha de venta' })
  @IsString()
  saleDate: string;

  @ApiProperty({ description: 'Número de venta', required: false })
  @IsOptional()
  @IsString()
  saleNumber?: string;
}
