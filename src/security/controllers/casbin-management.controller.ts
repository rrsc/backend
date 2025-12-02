import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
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
import { CasbinManagementService } from '../services/casbin-management.service';

@ApiTags('casbin-management')
@Controller('casbin-management')
@UseGuards(JwtAuthGuard, CasbinGuard)
@ApiBearerAuth('JWT-auth')
export class CasbinManagementController {
  constructor(private readonly casbinManagementService: CasbinManagementService) {}

  @Post('policies')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Agregar política', 
    description: 'Agrega una nueva política de acceso' 
  })
  @ApiResponse({ 
    status: 201, 
    description: 'Política agregada exitosamente' 
  })
  async addPolicy(@Body() body: { subject: string; resource: string; action: string }) {
    const result = await this.casbinManagementService.addPolicy(
      body.subject,
      body.resource,
      body.action
    );
    return { success: result };
  }

  @Delete('policies')
  @ApiOperation({ 
    summary: 'Eliminar política', 
    description: 'Elimina una política de acceso' 
  })
  async removePolicy(@Body() body: { subject: string; resource: string; action: string }) {
    const result = await this.casbinManagementService.removePolicy(
      body.subject,
      body.resource,
      body.action
    );
    return { success: result };
  }

  @Post('roles')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Asignar rol a usuario', 
    description: 'Asigna un rol a un usuario' 
  })
  async addRoleForUser(@Body() body: { user: string; role: string }) {
    const result = await this.casbinManagementService.addRoleForUser(
      body.user,
      body.role
    );
    return { success: result };
  }

  @Delete('roles')
  @ApiOperation({ 
    summary: 'Remover rol de usuario', 
    description: 'Remueve un rol de un usuario' 
  })
  async deleteRoleForUser(@Body() body: { user: string; role: string }) {
    const result = await this.casbinManagementService.deleteRoleForUser(
      body.user,
      body.role
    );
    return { success: result };
  }

  @Get('users/:username/roles')
  @ApiOperation({ 
    summary: 'Obtener roles de usuario', 
    description: 'Obtiene los roles asignados a un usuario' 
  })
  @ApiParam({
    name: 'username',
    description: 'Nombre de usuario',
  })
  async getRolesForUser(@Param('username') username: string) {
    const roles = await this.casbinManagementService.getRolesForUser(username);
    return { username, roles };
  }

  @Get('check-permission')
  @ApiOperation({ 
    summary: 'Verificar permiso', 
    description: 'Verifica si un usuario tiene un permiso específico' 
  })
  @ApiQuery({
    name: 'user',
    required: true,
    type: String,
    description: 'Nombre de usuario',
  })
  @ApiQuery({
    name: 'resource',
    required: true,
    type: String,
    description: 'Recurso',
  })
  @ApiQuery({
    name: 'action',
    required: true,
    type: String,
    description: 'Acción',
  })
  async checkPermission(
    @Query('user') user: string,
    @Query('resource') resource: string,
    @Query('action') action: string,
  ) {
    const hasPermission = await this.casbinManagementService.checkPermission(
      user,
      resource,
      action
    );
    return { user, resource, action, hasPermission };
  }

  @Get('resources')
  @ApiOperation({ 
    summary: 'Obtener recursos disponibles', 
    description: 'Obtiene la lista de recursos disponibles en el sistema' 
  })
  async getAvailableResources() {
    const resources = await this.casbinManagementService.getAvailableResources();
    return { resources };
  }

  @Get('actions')
  @ApiOperation({ 
    summary: 'Obtener acciones disponibles', 
    description: 'Obtiene la lista de acciones disponibles en el sistema' 
  })
  async getAvailableActions() {
    const actions = await this.casbinManagementService.getAvailableActions();
    return { actions };
  }

  @Post('initialize-defaults')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ 
    summary: 'Inicializar políticas por defecto', 
    description: 'Inicializa las políticas de acceso por defecto del sistema' 
  })
  async initializeDefaultPolicies() {
    await this.casbinManagementService.initializeDefaultPolicies();
    return { message: 'Default policies initialized successfully' };
  }
}
