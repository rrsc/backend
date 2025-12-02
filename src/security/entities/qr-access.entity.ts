import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { User } from './user.entity';

@Entity('qr_access_codes')
export class QRAccessCode extends BaseEntity {
  @Column()
  code: string; // Código QR único

  @Column({ name: 'user_id', nullable: true })
  userId: string; // Opcional: puede ser asignado a un usuario existente

  @Column()
  email: string; // Email del nuevo usuario

  @Column()
  temporaryPassword: string; // Contraseña temporal

  @Column({ default: 'PENDING' })
  status: string; // PENDING, USED, EXPIRED

  @Column({ type: 'timestamp' })
  expiresAt: Date;

  @Column({ type: 'json' })
  assignedRoles: string[]; // Roles a asignar al usuario

  @Column({ nullable: true })
  usedAt: Date;

  @Column({ nullable: true })
  usedIp: string;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
