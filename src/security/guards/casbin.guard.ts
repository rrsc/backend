import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { CasbinService } from '../services/casbin.service';
import { CASBIN_META_RESOURCE, CASBIN_META_ACTION } from '../decorators/casbin.decorator';

@Injectable()
export class CasbinGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private casbinService: CasbinService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    
    if (!user) {
      throw new ForbiddenException('User not authenticated');
    }

    // Obtener recurso y acción de los metadatos
    const resource = this.reflector.get<string>(CASBIN_META_RESOURCE, context.getHandler());
    const action = this.reflector.get<string>(CASBIN_META_ACTION, context.getHandler());

    // Si no hay metadatos, permitir acceso (para endpoints públicos)
    if (!resource || !action) {
      return true;
    }

    const hasPermission = await this.casbinService.checkPermission(
      user.username,
      resource,
      action,
    );

    if (!hasPermission) {
      throw new ForbiddenException(`Insufficient permissions for ${resource}:${action}`);
    }

    return true;
  }
}
