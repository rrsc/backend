import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsArray, IsBoolean, IsDateString, IsOptional, ValidateNested, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

class VolumeDiscountTierDto {
  @ApiProperty({ description: 'Cantidad mínima para aplicar el descuento' })
  @IsNumber()
  @Min(1)
  minQuantity: number;

  @ApiPropertyOptional({ description: 'Porcentaje de descuento' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPercentage?: number;

  @ApiPropertyOptional({ description: 'Monto fijo de descuento' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;
}

export class CreatePromotionDto {
  @ApiProperty({ description: 'Nombre de la promoción' })
  @IsString()
  name: string;

  @ApiProperty({ description: 'Descripción de la promoción' })
  @IsString()
  description: string;

  @ApiProperty({ 
    description: 'Tipo de promoción',
    enum: ['PERCENTAGE', 'FIXED_AMOUNT', 'BUY_X_GET_Y', 'BUNDLE', 'VOLUME_DISCOUNT']
  })
  @IsEnum(['PERCENTAGE', 'FIXED_AMOUNT', 'BUY_X_GET_Y', 'BUNDLE', 'VOLUME_DISCOUNT'])
  type: string;

  @ApiPropertyOptional({ description: 'Porcentaje de descuento' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountPercentage?: number;

  @ApiPropertyOptional({ description: 'Monto fijo de descuento' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  discountAmount?: number;

  @ApiPropertyOptional({ description: 'Cantidad a comprar (para BUY_X_GET_Y)' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  buyQuantity?: number;

  @ApiPropertyOptional({ description: 'Cantidad a obtener gratis (para BUY_X_GET_Y)' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  getQuantity?: number;

  @ApiPropertyOptional({ 
    description: 'Tiers de descuento por volumen',
    type: [VolumeDiscountTierDto],
    example: [
      { minQuantity: 3, discountPercentage: 5 },
      { minQuantity: 5, discountPercentage: 10 },
      { minQuantity: 10, discountPercentage: 15 }
    ]
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VolumeDiscountTierDto)
  volumeDiscountTiers?: VolumeDiscountTierDto[];

  @ApiProperty({ description: 'Fecha de inicio' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ description: 'Fecha de fin' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ description: 'Límite de usos (0 = ilimitado)' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  usageLimit?: number;

  @ApiPropertyOptional({ description: 'Se aplica automáticamente' })
  @IsOptional()
  @IsBoolean()
  isAutomatic?: boolean;

  @ApiPropertyOptional({ description: 'IDs de productos aplicables' })
  @IsOptional()
  @IsArray()
  applicableProductIds?: string[];

  @ApiPropertyOptional({ description: 'IDs de productos gratuitos' })
  @IsOptional()
  @IsArray()
  freeProductIds?: string[];
}
