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
  HttpStatus,
  Patch 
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
import { UsersService } from '../services/users.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@ApiTags('users')
@Controller('users')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Obtener lista de usuarios', 
    description: 'Retorna una lista paginada de usuarios. Requiere permisos de administrador.' 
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
    description: 'Buscar por nombre de usuario, email o nombres',
  })
  @ApiQuery({
    name: 'role',
    required: false,
    type: String,
    description: 'Filtrar por rol',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Lista de usuarios obtenida exitosamente' 
  })
  async findAll(
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
    @Query('search') search?: string,
    @Query('role') role?: string,
  ) {
    return this.usersService.findAll({ page, limit, search, role });
  }

  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener usuario por ID', 
    description: 'Retorna los detalles de un usuario específico' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario',
  })
  @ApiResponse({ 
    status: 200, 
    description: 'Usuario encontrado' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Usuario no encontrado' 
  })
  async findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Crear nuevo usuario', 
    description: 'Crea un nuevo usuario en el sistema. Requiere permisos de administrador.' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Usuario creado exitosamente' 
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Datos de entrada inválidos' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Usuario con mismo username o email ya existe' 
  })
  async create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar usuario', 
    description: 'Actualiza la información de un usuario existente' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario a actualizar',
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(id, updateUserDto);
  }

  @Patch(':id/password')
  @ApiOperation({ 
    summary: 'Cambiar contraseña', 
    description: 'Cambia la contraseña de un usuario' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario',
  })
  async changePassword(
    @Param('id') id: string,
    @Body() body: { newPassword: string; currentPassword?: string },
  ) {
    return this.usersService.changePassword(id, body.newPassword, body.currentPassword);
  }

  @Patch(':id/status')
  @ApiOperation({ 
    summary: 'Cambiar estado del usuario', 
    description: 'Activa o desactiva un usuario' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario',
  })
  async changeStatus(
    @Param('id') id: string,
    @Body() body: { isActive: boolean },
  ) {
    return this.usersService.changeStatus(id, body.isActive);
  }

  @Patch(':id/roles')
  @ApiOperation({ 
    summary: 'Actualizar roles del usuario', 
    description: 'Actualiza los roles asignados a un usuario' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario',
  })
  async updateRoles(
    @Param('id') id: string,
    @Body() body: { roleIds: string[] },
  ) {
    return this.usersService.updateRoles(id, body.roleIds);
  }

  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar usuario', 
    description: 'Elimina un usuario del sistema (eliminación lógica)' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario a eliminar',
  })
  async remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }

  @Get(':id/sessions')
  @ApiOperation({ 
    summary: 'Obtener sesiones del usuario', 
    description: 'Retorna el historial de sesiones de un usuario' 
  })
  @ApiParam({
    name: 'id',
    description: 'UUID del usuario',
  })
  async getUserSessions(
    @Param('id') id: string,
    @Query('page') page: number = 1,
    @Query('limit') limit: number = 10,
  ) {
    return this.usersService.getUserSessions(id, { page, limit });
  }
}
