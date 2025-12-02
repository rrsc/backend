import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional } from 'class-validator';

export class CreateCustomerDto {
  @ApiProperty({ description: 'Identificación (DNI, Cédula, etc.)' })
  @IsString()
  identification: string;

  @ApiProperty({ description: 'Nombres' })
  @IsString()
  firstName: string;

  @ApiProperty({ description: 'Apellidos' })
  @IsString()
  lastName: string;

  @ApiProperty({ description: 'Email' })
  @IsEmail()
  email: string;

  @ApiPropertyOptional({ description: 'Teléfono' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ description: 'Dirección' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ description: 'Ciudad' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ description: 'País' })
  @IsOptional()
  @IsString()
  country?: string;
}
