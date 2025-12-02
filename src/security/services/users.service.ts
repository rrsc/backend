import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not, ILike } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { Person } from '../entities/person.entity';
import { UserRole } from '../entities/user-role.entity';
import { Session } from '../entities/session.entity';
import { Role } from '../entities/role.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Person)
    private personRepository: Repository<Person>,
    @InjectRepository(UserRole)
    private userRoleRepository: Repository<UserRole>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string; role?: string }) {
    const { page, limit, search, role } = options;
    const skip = (page - 1) * limit;

    const query = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.person', 'person')
      .leftJoinAndSelect('user.userRoles', 'userRoles')
      .leftJoinAndSelect('userRoles.role', 'role');

    if (search) {
      query.where(
        '(user.username ILIKE :search OR person.firstName ILIKE :search OR person.lastName ILIKE :search OR person.email ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    if (role) {
      query.andWhere('role.code = :role', { role });
    }

    const [users, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('user.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['person', 'userRoles', 'userRoles.role'],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async create(createUserDto: CreateUserDto) {
    // Verificar si el username ya existe
    const existingUsername = await this.userRepository.findOne({
      where: { username: createUserDto.username },
    });

    if (existingUsername) {
      throw new ConflictException('Username already exists');
    }

    // Verificar si el email ya existe
    const existingEmail = await this.personRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingEmail) {
      throw new ConflictException('Email already exists');
    }

    // Crear persona
    const person = this.personRepository.create({
      identification: createUserDto.identification,
      firstName: createUserDto.firstName,
      lastName: createUserDto.lastName,
      email: createUserDto.email,
      phone: createUserDto.phone,
    });

    await this.personRepository.save(person);

    // Crear usuario
    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);
    const user = this.userRepository.create({
      username: createUserDto.username,
      password: hashedPassword,
      personId: person.id,
      isActive: createUserDto.isActive ?? true,
    });

    await this.userRepository.save(user);

    // Asignar roles si se proporcionan
    if (createUserDto.roleIds && createUserDto.roleIds.length > 0) {
      const userRoles = createUserDto.roleIds.map(roleId =>
        this.userRoleRepository.create({
          userId: user.id,
          roleId,
        }),
      );
      await this.userRoleRepository.save(userRoles);
    }

    return this.findOne(user.id);
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.findOne(id);

    // Verificar duplicados de username (excluyendo el actual)
    if (updateUserDto.username && updateUserDto.username !== user.username) {
      const existingUsername = await this.userRepository.findOne({
        where: { username: updateUserDto.username, id: Not(id) },
      });

      if (existingUsername) {
        throw new ConflictException('Username already exists');
      }
    }

    // Verificar duplicados de email (excluyendo el actual)
    if (updateUserDto.email && updateUserDto.email !== user.person.email) {
      const existingEmail = await this.personRepository.findOne({
        where: { email: updateUserDto.email, id: Not(user.personId) },
      });

      if (existingEmail) {
        throw new ConflictException('Email already exists');
      }
    }

    // Actualizar usuario si se proporciona password
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 12);
      await this.userRepository.update(id, {
        username: updateUserDto.username,
        password: updateUserDto.password,
        isActive: updateUserDto.isActive,
      });
    } else {
      await this.userRepository.update(id, {
        username: updateUserDto.username,
        isActive: updateUserDto.isActive,
      });
    }

    // Actualizar persona
    if (updateUserDto.email || updateUserDto.firstName || updateUserDto.lastName || updateUserDto.phone) {
      await this.personRepository.update(user.personId, {
        email: updateUserDto.email,
        firstName: updateUserDto.firstName,
        lastName: updateUserDto.lastName,
        phone: updateUserDto.phone,
      });
    }

    return this.findOne(id);
  }

  async changePassword(id: string, newPassword: string, currentPassword?: string) {
    const user = await this.userRepository.findOne({ where: { id } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verificar contraseña actual si se proporciona (para cambios del propio usuario)
    if (currentPassword && !(await bcrypt.compare(currentPassword, user.password))) {
      throw new BadRequestException('Current password is incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);
    await this.userRepository.update(id, { password: hashedPassword });

    return { message: 'Password changed successfully' };
  }

  async changeStatus(id: string, isActive: boolean) {
    const user = await this.findOne(id);
    await this.userRepository.update(id, { isActive });
    return { message: `User ${isActive ? 'activated' : 'deactivated'} successfully` };
  }

  async updateRoles(id: string, roleIds: string[]) {
    const user = await this.findOne(id);

    // Eliminar roles actuales
    await this.userRoleRepository.delete({ userId: id });

    // Asignar nuevos roles
    if (roleIds && roleIds.length > 0) {
      const userRoles = roleIds.map(roleId =>
        this.userRoleRepository.create({
          userId: id,
          roleId,
        }),
      );
      await this.userRoleRepository.save(userRoles);
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    const user = await this.findOne(id);
    await this.userRepository.update(id, { isActive: false });
    return { message: 'User deactivated successfully' };
  }

  async getUserSessions(userId: string, options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [sessions, total] = await this.sessionRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip,
      take: limit,
    });

    return {
      data: sessions,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
