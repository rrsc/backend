import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateMovieDto {
  @ApiProperty({ description: 'Título de la película' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Director de la película' })
  @IsString()
  director: string;

  @ApiProperty({ description: 'Formato (DVD, Blu-ray, Digital)' })
  @IsString()
  format: string;

  @ApiProperty({ description: 'Duración en minutos' })
  @IsNumber()
  @Min(1)
  duration: number;

  @ApiProperty({ description: 'Género cinematográfico' })
  @IsString()
  genre: string;

  @ApiProperty({ description: 'Sinopsis' })
  @IsString()
  synopsis: string;

  @ApiProperty({ description: 'ID del producto asociado' })
  @IsString()
  productId: string;
}