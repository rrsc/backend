import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsISBN, Min } from 'class-validator';

export class CreateBookDto {
  @ApiProperty({ description: 'Título del libro' })
  @IsString()
  title: string;

  @ApiProperty({ description: 'Autor del libro' })
  @IsString()
  author: string;

  @ApiProperty({ description: 'Editorial' })
  @IsString()
  publisher: string;

  @ApiProperty({ description: 'Contenido o sinopsis' })
  @IsString()
  content: string;

  @ApiProperty({ description: 'Número de páginas' })
  @IsNumber()
  @Min(1)
  pages: number;

  @ApiProperty({ description: 'ISBN' })
  @IsISBN()
  isbn: string;

  @ApiProperty({ description: 'Idioma' })
  @IsString()
  language: string;

  @ApiProperty({ description: 'ID del producto asociado' })
  @IsString()
  productId: string;
}
