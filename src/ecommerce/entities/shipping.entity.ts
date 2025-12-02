import { Entity, Column, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Sale } from './sale.entity';

@Entity('shipping')
export class Shipping extends BaseEntity {
  @Column({ name: 'sale_id' })
  saleId: string;

  @Column()
  shippingMethod: string; // STANDARD, EXPRESS, SAME_DAY

  @Column('decimal', { precision: 10, scale: 2 })
  shippingCost: number;

  @Column()
  trackingNumber: string;

  @Column()
  carrier: string; // DHL, FedEx, UPS, etc.

  @Column()
  address: string;

  @Column()
  city: string;

  @Column()
  country: string;

  @Column()
  postalCode: string;

  @Column({ default: 'PENDING' })
  status: string; // PENDING, SHIPPED, IN_TRANSIT, DELIVERED

  @Column({ type: 'timestamp', nullable: true })
  shippedAt: Date;

  @Column({ type: 'timestamp', nullable: true })
  estimatedDelivery: Date;

  @Column({ type: 'timestamp', nullable: true })
  deliveredAt: Date;

  @OneToOne(() => Sale, sale => sale.shipping)
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;
}
