import { DataSource } from 'typeorm';
import { config } from 'dotenv';
import { Person } from '../security/entities/person.entity';
import { User } from '../security/entities/user.entity';
import { Role } from '../security/entities/role.entity';
import { UserRole } from '../security/entities/user-role.entity';
import { Session } from '../security/entities/session.entity';
import { CasbinRule } from '../security/entities/casbin-rule.entity';
import { ParameterGroup } from '../parameters/entities/parameter-group.entity';
import { Parameter } from '../parameters/entities/parameter.entity';
import { ProductType } from '../ecommerce/entities/product-type.entity';
import { Product } from '../ecommerce/entities/product.entity';
// Eliminar Currency y ExchangeRate

config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_DATABASE || 'ecommerce_inventory',
  entities: [
    Person,
    User,
    Role,
    UserRole,
    Session,
    CasbinRule,
    ParameterGroup,
    Parameter,
    ProductType,
    Product,
    // Eliminar Currency y ExchangeRate
  ],
  migrations: [__dirname + '/../migrations/*{.ts,.js}'],
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  migrationsTableName: 'migrations',
});
