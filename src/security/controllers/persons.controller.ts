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
import { JwtAuthGuard } from '../guards/jwt.guard';
import { CasbinGuard } from '../guards/casbin.guard';
import { PersonsService } from '../services/persons.service';
import { CreatePersonDto } from '../dto/create-person.dto';
import { UpdatePersonDto } from '../dto/update-person.dto';

@ApiTags('persons')
@Controller('persons')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class PersonsController {
  constructor(private readonly personsService: PersonsService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de personas', 
    description: 'Retorna una lista paginada de personas' 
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
    description: 'Buscar por identificación, nombres, apellidos o email',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de personas obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.personsService.findAll({ page, limit, search });
  }

  @Get('search')
  @ApiOperation({ 
    summary: 'Búsqueda rápida de personas', 
    description: 'Búsqueda rápida de personas para autocompletado' 
  })
  @ApiQuery({
    name: 'q',
    required: true,
    type: String,
    description: 'Término de búsqueda',
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
    description: 'Límite de resultados',
    example: 10,
  })
  async search(
    @Query('q') search: string,
    @Query('limit') limit: number = 10,
  ) {
    return this.personsService.searchPersons(search, limit);
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener persona por ID', 
    description: 'Retorna los detalles de una persona específica' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID de la persona',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Persona encontrada' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Persona no encontrada' 
  })
  async findOne(@Param('id') id: string) {
    return this.personsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nueva persona', 
    description: 'Crea una nueva persona en el sistema' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Persona creada exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Persona con misma identificación o email ya existe' 
  })
  async create(@Body() createPersonDto: CreatePersonDto) {
    return this.personsService.create(createPersonDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar persona', 
    description: 'Actualiza la información de una persona existente' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID de la persona a actualizar',
  })
  async update(
    @Param('id') id: string,
    @Body() updatePersonDto: UpdatePersonDto,
  ) {
    return this.personsService.update(id, updatePersonDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar persona', 
    description: 'Elimina una persona del sistema' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID de la persona a eliminar',
  })
  async remove(@Param('id') id: string) {
    return this.personsService.remove(id);
  }
}
