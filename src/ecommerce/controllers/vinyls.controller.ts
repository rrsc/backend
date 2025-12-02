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
import { CreateVinylDto } from '../dto/create-vinyl.dto';
import { VinylsService } from '../services/vinyls.service';

@ApiTags('vinyls')
@Controller('vinyls')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class VinylsController {
  constructor(private readonly vinylsService: VinylsService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de vinilos', 
    description: 'Retorna una lista paginada de vinilos' 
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
    description: 'Buscar por álbum, artista o tipo de música',
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.vinylsService.findAll({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener vinilo por ID', 
    description: 'Retorna los detalles de un vinilo específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del vinilo',
  })
  async findOne(@Param('id') id: string) {
    return this.vinylsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nuevo vinilo', 
    description: 'Crea un nuevo vinilo en el sistema' 
  })
  async create(@Body() createVinylDto: CreateVinylDto) {
    return this.vinylsService.create(createVinylDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar vinilo', 
    description: 'Actualiza la información de un vinilo existente' 
  })
  async update(
    @Param('id') id: string,
    @Body() updateVinylDto: CreateVinylDto,
  ) {
    return this.vinylsService.update(id, updateVinylDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar vinilo', 
    description: 'Elimina un vinilo del sistema' 
  })
  async remove(@Param('id') id: string) {
    return this.vinylsService.remove(id);
  }
}
