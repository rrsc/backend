import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Not } from 'typeorm';
import { Role } from '../entities/role.entity';
import { UserRole } from '../entities/user-role.entity';
import { CreateRoleDto } from '../dto/create-role.dto';
import { UpdateRoleDto } from '../dto/update-role.dto';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    @InjectRepository(UserRole)
    private userRoleRepository: Repository<UserRole>,
  ) {}

  async findAll(options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [roles, total] = await this.roleRepository.findAndCount({
      order: { name: 'ASC' },
      skip,
      take: limit,
    });

    return {
      data: roles,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const role = await this.roleRepository.findOne({
      where: { id },
      relations: ['userRoles', 'userRoles.user', 'userRoles.user.person'],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async create(createRoleDto: CreateRoleDto) {
    // Verificar si ya existe un rol con el mismo código
    const existingRole = await this.roleRepository.findOne({
      where: { code: createRoleDto.code },
    });

    if (existingRole) {
      throw new ConflictException('A role with this code already exists');
    }

    const role = this.roleRepository.create(createRoleDto);
    return this.roleRepository.save(role);
  }

  async update(id: string, updateRoleDto: UpdateRoleDto) {
    const role = await this.findOne(id);

    // Verificar duplicados de código (excluyendo el actual)
    if (updateRoleDto.code && updateRoleDto.code !== role.code) {
      const existingRole = await this.roleRepository.findOne({
        where: { code: updateRoleDto.code, id: Not(id) },
      });

      if (existingRole) {
        throw new ConflictException('A role with this code already exists');
      }
    }

    await this.roleRepository.update(id, updateRoleDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const role = await this.findOne(id);
    
    // Verificar si tiene usuarios asignados
    if (role.userRoles && role.userRoles.length > 0) {
      throw new BadRequestException('Cannot delete role with assigned users');
    }

    await this.roleRepository.delete(id);
    return { message: 'Role deleted successfully' };
  }

  async getRoleUsers(roleId: string, options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [userRoles, total] = await this.userRoleRepository.findAndCount({
      where: { roleId },
      relations: ['user', 'user.person'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const users = userRoles.map(userRole => ({
      ...userRole.user,
      person: userRole.user.person,
      assignedAt: userRole.createdAt,
    }));

    return {
      data: users,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
