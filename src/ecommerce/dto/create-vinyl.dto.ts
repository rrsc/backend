import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, Min, IsOptional } from 'class-validator';

export class CreateVinylDto {
  @ApiProperty({ description: 'Nombre del álbum' })
  @IsString()
  albumName: string;

  @ApiProperty({ description: 'Artista o banda' })
  @IsString()
  artist: string;

  @ApiProperty({ description: 'Tipo de música (Rock, Pop, Jazz, etc.)' })
  @IsString()
  musicType: string;

  @ApiProperty({ description: 'Año de lanzamiento' })
  @IsNumber()
  @Min(1900)
  year: number;

  @ApiProperty({ description: 'Discográfica' })
  @IsString()
  label: string;

  @ApiProperty({ description: 'Lista de canciones' })
  @IsString()
  tracklist: string;

  @ApiProperty({ description: 'ID del producto asociado' })
  @IsString()
  productId: string;
}