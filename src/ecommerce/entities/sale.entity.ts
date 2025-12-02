import { Entity, Column, ManyToOne, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Customer } from './customer.entity';
import { SaleItem } from './sale-item.entity';
import { Shipping } from './shipping.entity';
import { Payment } from './payments.entity';

@Entity('sales')
export class Sale extends BaseEntity {
  @Column()
  saleNumber: string;

  @Column({ type: 'timestamp' })
  saleDate: Date;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @Column('decimal', { precision: 10, scale: 2 })
  taxAmount: number;

  @Column('decimal', { precision: 10, scale: 2 })
  finalAmount: number;

  @Column({ default: 'PENDING' })
  status: string; // PENDING, COMPLETED, CANCELLED

  @Column({ name: 'customer_id' })
  customerId: string;

  @ManyToOne(() => Customer, customer => customer.sales)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => SaleItem, saleItem => saleItem.sale)
  items: SaleItem[];

  @OneToOne(() => Shipping, shipping => shipping.sale)
  shipping: Shipping;

  @OneToOne(() => Payment, payment => payment.sale)
  payment: Payment;
  
}
