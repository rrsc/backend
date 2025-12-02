import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { User } from './user.entity';

@Entity('security_audit')
export class SecurityAudit extends BaseEntity {
  @Column({ name: 'user_id', nullable: true })
  userId: string;

  @Column()
  action: string; // LOGIN, LOGOUT, PURCHASE, CART_UPDATE, etc.

  @Column()
  resource: string; // Endpoint o recurso accedido

  @Column('text')
  description: string;

  @Column()
  ipAddress: string;

  @Column({ nullable: true })
  userAgent: string;

  @Column({ type: 'json', nullable: true })
  geolocation: {
    country: string;
    region: string;
    city: string;
    latitude: number;
    longitude: number;
  };

  @Column({ type: 'json', nullable: true })
  metadata: any; // Datos adicionales específicos de la acción

  @Column({ default: false })
  isSuspicious: boolean;

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'user_id' })
  user: User;
}
