import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QRAccessCode } from '../entities/qr-access.entity';
import { User } from '../entities/user.entity';
import { Person } from '../entities/person.entity';
import { UsersService } from './users.service';
import * as bcrypt from 'bcryptjs';
import * as QRCode from 'qrcode';

@Injectable()
export class QRRegistrationService {
  constructor(
    @InjectRepository(QRAccessCode)
    private qrAccessCodeRepository: Repository<QRAccessCode>,
    private usersService: UsersService,
  ) {}

  async generateQRAccessCode(email: string, roles: string[] = ['customer']): Promise<{ qrCode: string; accessCode: string }> {
    // Generar código único
    const accessCode = this.generateUniqueCode();
    const temporaryPassword = this.generateTemporaryPassword();

    // Crear registro de código QR
    const qrAccess = this.qrAccessCodeRepository.create({
      code: accessCode,
      email,
      temporaryPassword: await bcrypt.hash(temporaryPassword, 12),
      assignedRoles: roles,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 horas
    });

    await this.qrAccessCodeRepository.save(qrAccess);

    // Generar QR code como data URL
    const qrData = JSON.stringify({
      code: accessCode,
      email: email,
      type: 'registration'
    });

    const qrCode = await QRCode.toDataURL(qrData);

    return {
      qrCode,
      accessCode,
    };
  }

  async registerWithQRCode(qrCode: string, userData: any, ipAddress: string): Promise<User> {
    const qrAccess = await this.qrAccessCodeRepository.findOne({
      where: { code: qrCode, status: 'PENDING' }
    });

    if (!qrAccess) {
      throw new NotFoundException('Código QR inválido o expirado');
    }

    if (qrAccess.expiresAt < new Date()) {
      throw new BadRequestException('El código QR ha expirado');
    }

    // Crear usuario
    const user = await this.usersService.create({
      username: userData.username || qrAccess.email,
      password: qrAccess.temporaryPassword,
      email: qrAccess.email,
      firstName: userData.firstName,
      lastName: userData.lastName,
      identification: userData.identification,
      roleIds: await this.getRoleIdsFromCodes(qrAccess.assignedRoles),
    });

    // Marcar código como usado
    qrAccess.status = 'USED';
    qrAccess.usedAt = new Date();
    qrAccess.usedIp = ipAddress;
    qrAccess.userId = user.id;
    await this.qrAccessCodeRepository.save(qrAccess);

    return user;
  }

  private generateUniqueCode(): string {
    return `QR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateTemporaryPassword(): string {
    return Math.random().toString(36).slice(-8);
  }

  private async getRoleIdsFromCodes(roleCodes: string[]): Promise<string[]> {
    // Implementar lógica para obtener IDs de roles basados en códigos
    // Esto dependerá de tu implementación específica de roles
    return [];
  }
}
