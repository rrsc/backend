import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Put, 
  Delete, 
  UseGuards,
  Query,
  HttpCode,
  HttpStatus 
} from '@nestjs/common';
import { 
  ApiTags, 
  ApiOperation, 
  ApiResponse, 
  ApiBearerAuth,
  ApiQuery,
  ApiParam 
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../security/guards/jwt.guard';
import { CasbinGuard } from '../../security/guards/casbin.guard';
import { CreateBookDto } from '../dto/create-book.dto';
import { BooksService } from '../services/books.service';

@ApiTags('books')
@Controller('books')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de libros', 
    description: 'Retorna una lista paginada de libros' 
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
    description: 'Número de página',
    example: 1,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Límite de resultados por página',
    example: 10,
  })
  @ApiQuery({
    name: 'search',
    required: false,
    type: String,
    description: 'Buscar por título, autor o ISBN',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de libros obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.booksService.findAll({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener libro por ID', 
    description: 'Retorna los detalles de un libro específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del libro',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Libro encontrado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Libro no encontrado' 
  })
  async findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nuevo libro', 
    description: 'Crea un nuevo libro en el sistema' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Libro creado exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  async create(@Body() createBookDto: CreateBookDto) {
    return this.booksService.create(createBookDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar libro', 
    description: 'Actualiza la información de un libro existente' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del libro a actualizar',
  })
  async update(
    @Param('id') id: string,
    @Body() updateBookDto: CreateBookDto,
  ) {
    return this.booksService.update(id, updateBookDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar libro', 
    description: 'Elimina un libro del sistema' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del libro a eliminar',
  })
  async remove(@Param('id') id: string) {
    return this.booksService.remove(id);
  }
}