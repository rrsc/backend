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
import { RolesService } from '../services/roles.service';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';

@ApiTags('roles')
@Controller('roles')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de roles', 
    description: 'Retorna una lista paginada de roles' 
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
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de roles obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.rolesService.findAll({ page, limit });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener rol por ID', 
    description: 'Retorna los detalles de un rol específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del rol',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Rol encontrado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Rol no encontrado' 
  })
  async findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nuevo rol', 
    description: 'Crea un nuevo rol en el sistema' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Rol creado exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Rol con mismo código ya existe' 
  })
  async create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.create(createRoleDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar rol', 
    description: 'Actualiza la información de un rol existente' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del rol a actualizar',
  })
  async update(
    @Param('id') id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ) {
    return this.rolesService.update(id, updateRoleDto);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar rol', 
    description: 'Elimina un rol del sistema' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del rol a eliminar',
  })
  async remove(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }

  @Get(':id/users')
  @ApiOperation({ 
    summary: 'Obtener usuarios del rol', 
    description: 'Retorna los usuarios que tienen asignado este rol' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del rol',
  })
  async getRoleUsers(
    @Param('id') id: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.rolesService.getRoleUsers(id, { page, limit });
  }
}
