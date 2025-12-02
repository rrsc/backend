import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsEmail, IsOptional } from 'class-validator';

export class CreatePersonDto {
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
}
