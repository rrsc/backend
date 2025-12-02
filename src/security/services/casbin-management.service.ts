import { Injectable, Logger } from '@nestjs/common';
import { CasbinService } from './casbin.service';

@Injectable()
export class CasbinManagementService {
  private readonly logger = new Logger(CasbinManagementService.name);

  constructor(private readonly casbinService: CasbinService) {}

  // Gestión de políticas
  async addPolicy(sub: string, obj: string, act: string): Promise<boolean> {
    try {
      const result = await this.casbinService.addPolicy(sub, obj, act);
      this.logger.log(`Policy added: ${sub}, ${obj}, ${act}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to add policy: ${sub}, ${obj}, ${act}`, error);
      return false;
    }
  }

  async removePolicy(sub: string, obj: string, act: string): Promise<boolean> {
    try {
      const result = await this.casbinService.removePolicy(sub, obj, act);
      this.logger.log(`Policy removed: ${sub}, ${obj}, ${act}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to remove policy: ${sub}, ${obj}, ${act}`, error);
      return false;
    }
  }

  async getPoliciesForSubject(sub: string): Promise<string[][]> {
    try {
      // Esto depende de la implementación específica de Casbin
      // En una implementación real, necesitarías acceder al enforcer directamente
      this.logger.log(`Getting policies for subject: ${sub}`);
      return [];
    } catch (error) {
      this.logger.error(`Failed to get policies for subject: ${sub}`, error);
      return [];
    }
  }

  // Gestión de roles
  async addRoleForUser(user: string, role: string): Promise<boolean> {
    try {
      const result = await this.casbinService.addRoleForUser(user, role);
      this.logger.log(`Role ${role} added for user ${user}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to add role ${role} for user ${user}`, error);
      return false;
    }
  }

  async deleteRoleForUser(user: string, role: string): Promise<boolean> {
    try {
      const result = await this.casbinService.deleteRoleForUser(user, role);
      this.logger.log(`Role ${role} removed from user ${user}`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to remove role ${role} from user ${user}`, error);
      return false;
    }
  }

  async getRolesForUser(user: string): Promise<string[]> {
    try {
      const roles = await this.casbinService.getRolesForUser(user);
      this.logger.log(`Roles for user ${user}: ${roles.join(', ')}`);
      return roles;
    } catch (error) {
      this.logger.error(`Failed to get roles for user ${user}`, error);
      return [];
    }
  }

  // Verificación de permisos
  async checkPermission(user: string, resource: string, action: string): Promise<boolean> {
    try {
      const hasPermission = await this.casbinService.checkPermission(user, resource, action);
      this.logger.log(`Permission check: ${user} -> ${resource}:${action} = ${hasPermission}`);
      return hasPermission;
    } catch (error) {
      this.logger.error(`Failed to check permission: ${user} -> ${resource}:${action}`, error);
      return false;
    }
  }

  // Gestión de recursos y acciones
  async getAvailableResources(): Promise<string[]> {
    // En una implementación real, esto vendría de la base de datos o configuración
    return [
      'users',
      'products',
      'sales',
      'customers',
      'books',
      'movies',
      'vinyls',
      'compact-discs',
      'reports',
      'parameters',
      'roles',
      'persons',
    ];
  }

  async getAvailableActions(): Promise<string[]> {
    // Acciones CRUD estándar más algunas específicas
    return [
      'create',
      'read',
      'update',
      'delete',
      'list',
      'export',
      'import',
      'manage',
    ];
  }

  // Inicialización de políticas por defecto
  async initializeDefaultPolicies() {
    try {
      this.logger.log('Initializing default Casbin policies...');

      // Políticas para el rol admin (acceso total)
      const adminPolicies = [
        ['admin', 'users', 'manage'],
        ['admin', 'products', 'manage'],
        ['admin', 'sales', 'manage'],
        ['admin', 'customers', 'manage'],
        ['admin', 'books', 'manage'],
        ['admin', 'movies', 'manage'],
        ['admin', 'vinyls', 'manage'],
        ['admin', 'compact-discs', 'manage'],
        ['admin', 'reports', 'manage'],
        ['admin', 'parameters', 'manage'],
        ['admin', 'roles', 'manage'],
        ['admin', 'persons', 'manage'],
      ];

      // Políticas para el rol manager
      const managerPolicies = [
        ['manager', 'products', 'manage'],
        ['manager', 'sales', 'manage'],
        ['manager', 'customers', 'manage'],
        ['manager', 'books', 'read'],
        ['manager', 'movies', 'read'],
        ['manager', 'vinyls', 'read'],
        ['manager', 'compact-discs', 'read'],
        ['manager', 'reports', 'manage'],
        ['manager', 'persons', 'read'],
      ];

      // Políticas para el rol seller
      const sellerPolicies = [
        ['seller', 'products', 'read'],
        ['seller', 'sales', 'manage'],
        ['seller', 'customers', 'manage'],
        ['seller', 'books', 'read'],
        ['seller', 'movies', 'read'],
        ['seller', 'vinyls', 'read'],
        ['seller', 'compact-discs', 'read'],
        ['seller', 'reports', 'read'],
      ];

      // Políticas para el rol customer (solo lectura de productos y sus propias compras)
      const customerPolicies = [
        ['customer', 'products', 'read'],
        ['customer', 'books', 'read'],
        ['customer', 'movies', 'read'],
        ['customer', 'vinyls', 'read'],
        ['customer', 'compact-discs', 'read'],
      ];

      // Agregar todas las políticas
      const allPolicies = [
        ...adminPolicies,
        ...managerPolicies,
        ...sellerPolicies,
        ...customerPolicies,
      ];

      for (const policy of allPolicies) {
        await this.addPolicy(policy[0], policy[1], policy[2]);
      }

      this.logger.log('Default Casbin policies initialized successfully');
    } catch (error) {
      this.logger.error('Failed to initialize default Casbin policies', error);
    }
  }
}
