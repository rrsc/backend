import { DataSource } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Person } from '../security/entities/person.entity';
import { User } from '../security/entities/user.entity';
import { Role } from '../security/entities/role.entity';
import { UserRole } from '../security/entities/user-role.entity';
import { ParameterGroup } from '../parameters/entities/parameter-group.entity';
import { Parameter } from '../parameters/entities/parameter.entity';
import { ProductType } from '../ecommerce/entities/product-type.entity';
import { CasbinManagementService } from '../security/services/casbin-management.service';

export class Seeder {
  constructor(
    private dataSource: DataSource,
    private casbinManagementService?: CasbinManagementService,
  ) {}

  async seed() {
    await this.seedRoles();
    await this.seedAdminUser();
    await this.seedParameters();
    await this.seedProductTypes();
    
    // Inicializar políticas de Casbin si el servicio está disponible
    if (this.casbinManagementService) {
      await this.casbinManagementService.initializeDefaultPolicies();
    }
  }

  private async seedRoles() {
    const roleRepository = this.dataSource.getRepository(Role);

    const roles = [
      { name: 'Administrator', code: 'admin', description: 'System administrator with full access' },
      { name: 'Manager', code: 'manager', description: 'Manager with elevated permissions' },
      { name: 'Seller', code: 'seller', description: 'Sales personnel' },
      { name: 'Customer', code: 'customer', description: 'Regular customer' },
    ];

    for (const roleData of roles) {
      const exists = await roleRepository.findOne({ where: { code: roleData.code } });
      if (!exists) {
        await roleRepository.save(roleRepository.create(roleData));
      }
    }
  }

  private async seedAdminUser() {
    const userRepository = this.dataSource.getRepository(User);
    const personRepository = this.dataSource.getRepository(Person);
    const roleRepository = this.dataSource.getRepository(Role);
    const userRoleRepository = this.dataSource.getRepository(UserRole);

    const adminRole = await roleRepository.findOne({ where: { code: 'admin' } });

    if (!adminRole) {
      console.log('Admin role not found, skipping admin user creation');
      return;
    }

    const existingAdmin = await userRepository.findOne({
      where: { username: 'admin' }
    });

    if (!existingAdmin) {
      // Create admin person
      const adminPerson = personRepository.create({
        identification: '0000000000',
        firstName: 'System',
        lastName: 'Administrator',
        email: 'admin@ecommerce.com',
      });
      await personRepository.save(adminPerson);

      // Create admin user
      const hashedPassword = await bcrypt.hash('admin123', 12);
      const adminUser = userRepository.create({
        username: 'admin',
        password: hashedPassword,
        personId: adminPerson.id,
        isActive: true,
      });
      await userRepository.save(adminUser);

      // Assign admin role
      const adminUserRole = userRoleRepository.create({
        userId: adminUser.id,
        roleId: adminRole.id,
      });
      await userRoleRepository.save(adminUserRole);

      console.log('Admin user created successfully');
    }
  }

  private async seedParameters() {
    const parameterGroupRepository = this.dataSource.getRepository(ParameterGroup);
    const parameterRepository = this.dataSource.getRepository(Parameter);

    // Seed parameter groups
    const groups = [
      { code: 'SYSTEM', description: 'System Configuration' },
      { code: 'SECURITY', description: 'Security Settings' },
      { code: 'EMAIL', description: 'Email Configuration' },
      { code: 'CURRENCY', description: 'Currency Configuration' }, // Nuevo grupo para monedas
      { code: 'EXCHANGE_RATE', description: 'Exchange Rates' }, // Nuevo grupo para tasas de cambio
    ];

    for (const groupData of groups) {
      const exists = await parameterGroupRepository.findOne({
        where: { code: groupData.code }
      });
      if (!exists) {
        await parameterGroupRepository.save(
          parameterGroupRepository.create(groupData)
        );
      }
    }

    // Get groups for parameter creation
    const systemGroup = await parameterGroupRepository.findOne({ where: { code: 'SYSTEM' } });
    const securityGroup = await parameterGroupRepository.findOne({ where: { code: 'SECURITY' } });
    const currencyGroup = await parameterGroupRepository.findOne({ where: { code: 'CURRENCY' } });
    const exchangeGroup = await parameterGroupRepository.findOne({ where: { code: 'EXCHANGE_RATE' } });

    if (systemGroup && securityGroup && currencyGroup && exchangeGroup) {
      const parameters = [
        // Parámetros del sistema
        { code: 'APP_NAME', description: 'Application Name', value: 'E-commerce System', groupId: systemGroup.id },
        { code: 'DEFAULT_CURRENCY', description: 'Default Currency', value: 'USD', groupId: systemGroup.id },

        // Parámetros de seguridad
        { code: 'JWT_EXPIRES_IN', description: 'JWT Expiration Time', value: '1h', groupId: securityGroup.id },
        { code: 'REFRESH_EXPIRES_IN', description: 'Refresh Token Expiration', value: '7d', groupId: securityGroup.id },

        // Monedas disponibles
        { code: 'CURRENCY_USD', description: 'US Dollar', value: 'USD', groupId: currencyGroup.id },
        { code: 'CURRENCY_EUR', description: 'Euro', value: 'EUR', groupId: currencyGroup.id },
        { code: 'CURRENCY_PEN', description: 'Boliviano', value: 'Bs', groupId: currencyGroup.id },

        // Tasas de cambio (ejemplo)
        { code: 'EXCHANGE_USD_EUR', description: 'USD to EUR', value: '0.85', groupId: exchangeGroup.id },
        { code: 'EXCHANGE_USD_PEN', description: 'USD to PEN', value: '3.75', groupId: exchangeGroup.id },
      ];

      for (const paramData of parameters) {
        const exists = await parameterRepository.findOne({
          where: { code: paramData.code }
        });
        if (!exists) {
          await parameterRepository.save(
            parameterRepository.create(paramData)
          );
        }
      }
    }
  }

  private async seedProductTypes() {
    const productTypeRepository = this.dataSource.getRepository(ProductType);

    const productTypes = [
      { name: 'Book', code: 'BOOK', description: 'Physical and digital books' },
      { name: 'Movie', code: 'MOVIE', description: 'Movies in various formats' },
      { name: 'Vinyl', code: 'VINYL', description: 'Vinyl records' },
      { name: 'CD', code: 'CD', description: 'Compact discs' },
    ];

    for (const typeData of productTypes) {
      const exists = await productTypeRepository.findOne({
        where: { code: typeData.code }
      });
      if (!exists) {
        await productTypeRepository.save(
          productTypeRepository.create(typeData)
        );
      }
    }
  }
}
