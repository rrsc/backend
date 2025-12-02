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
import { CreateCompactDiscDto } from '../dto/create-compact-disc.dto';
import { CompactDiscsService } from '../services/compact-discs.service';

@ApiTags('compact-discs')
@Controller('compact-discs')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class CompactDiscsController {
  constructor(private readonly compactDiscsService: CompactDiscsService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de CDs', 
    description: 'Retorna una lista paginada de CDs' 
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
    description: 'Buscar por álbum, artista o género',
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
  ) {
    return this.compactDiscsService.findAll({ page, limit, search });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener CD por ID', 
    description: 'Retorna los detalles de un CD específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del CD',
  })
  async findOne(@Param('id') id: string) {
    return this.compactDiscsService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nuevo CD', 
    description: 'Crea un nuevo CD en el sistema' 
  })
  async create(@Body() createCompactDiscDto: CreateCompactDiscDto) {
    return this.compactDiscsService.create(createCompactDiscDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar CD', 
    description: 'Actualiza la información de un CD existente' 
  })
  async update(
    @Param('id') id: string,
    @Body() updateCompactDiscDto: CreateCompactDiscDto,
  ) {
    return this.compactDiscsService.update(id, updateCompactDiscDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar CD', 
    description: 'Elimina un CD del sistema' 
  })
  async remove(@Param('id') id: string) {
    return this.compactDiscsService.remove(id);
  }
}
