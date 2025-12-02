import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsArray, IsOptional } from 'class-validator';

export class CreateCompactDiscDto {
  @ApiProperty({ description: 'Nombre del álbum' })
  @IsString()
  albumName: string;

  @ApiProperty({ description: 'Artista o banda' })
  @IsString()
  artist: string;

  @ApiProperty({ description: 'Género musical' })
  @IsString()
  genre: string;

  @ApiProperty({ description: 'Año de lanzamiento' })
  @IsNumber()
  @Min(1900)
  year: number;

  @ApiProperty({ description: 'Discográfica' })
  @IsString()
  label: string;

  @ApiProperty({ description: 'Lista de canciones (separadas por coma)' })
  @IsString()
  tracklist: string;

  @ApiProperty({ description: 'Número total de pistas' })
  @IsNumber()
  @Min(1)
  totalTracks: number;

  @ApiProperty({ description: 'ID del producto asociado' })
  @IsString()
  productId: string;
}
