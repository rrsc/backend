import { Module, Global } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './controllers/auth.controller';
import { UsersController } from './controllers/users.controller';
import { PersonsController } from './controllers/persons.controller';
import { RolesController } from './controllers/roles.controller';
import { CasbinManagementController } from './controllers/casbin-management.controller';
import { AuthService } from './services/auth.service';
import { UsersService } from './services/users.service';
import { PersonsService } from './services/persons.service';
import { RolesService } from './services/roles.service';
import { CasbinService } from './services/casbin.service';
import { CasbinManagementService } from './services/casbin-management.service';
import { JwtAuthGuard } from './guards/jwt.guard';
import { CasbinGuard } from './guards/casbin.guard';
import { 
  User, 
  Person, 
  Role, 
  UserRole, 
  Session,
  CasbinRule 
} from './entities';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Person,
      Role,
      UserRole,
      Session,
      CasbinRule,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: { 
          expiresIn: configService.get('JWT_EXPIRES_IN', '1h') 
        },
      }),
      inject: [ConfigService],
    }),
  ],
  controllers: [
    AuthController,
    UsersController,
    PersonsController,
    RolesController,
    CasbinManagementController, // Nuevo controlador
  ],
  providers: [
    AuthService,
    UsersService,
    PersonsService,
    RolesService,
    CasbinService,
    CasbinManagementService, // Nuevo servicio
    JwtAuthGuard,
    CasbinGuard,
  ],
  exports: [
    AuthService, 
    UsersService, 
    PersonsService,
    RolesService,
    CasbinService,
    CasbinManagementService,
    JwtAuthGuard, 
    CasbinGuard,
    JwtModule,
    TypeOrmModule.forFeature([User, Person, Role, UserRole, Session]),
  ],
})
export class SecurityModule {}
