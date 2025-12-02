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
import { CreateMovieDto } from '../dto/create-movie.dto';
import { MoviesService } from '../services/movies.service';

@ApiTags('movies')
@Controller('movies')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class MoviesController {
  constructor(private readonly moviesService: MoviesService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de películas', 
    description: 'Retorna una lista paginada de películas' 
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
    description: 'Buscar por título, director o género',
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.moviesService.findAll({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener película por ID', 
    description: 'Retorna los detalles de una película específica' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID de la película',
  })
  async findOne(@Param('id') id: string) {
    return this.moviesService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nueva película', 
    description: 'Crea una nueva película en el sistema' 
  })
  async create(@Body() createMovieDto: CreateMovieDto) {
    return this.moviesService.create(createMovieDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar película', 
    description: 'Actualiza la información de una película existente' 
  })
  async update(
    @Param('id') id: string,
    @Body() updateMovieDto: CreateMovieDto,
  ) {
    return this.moviesService.update(id, updateMovieDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar película', 
    description: 'Elimina una película del sistema' 
  })
  async remove(@Param('id') id: string) {
    return this.moviesService.remove(id);
  }
}
