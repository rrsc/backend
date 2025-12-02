import { Entity, Column, JoinColumn, OneToOne } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Sale } from './sale.entity';

@Entity('payments')
export class Payment extends BaseEntity {
  @Column({ name: 'sale_id' })
  saleId: string;

  @Column()
  paymentMethod: string; // CREDIT_CARD, DEBIT_CARD, PAYPAL, CASH, BANK_TRANSFER

  @Column('decimal', { precision: 10, scale: 2 })
  amount: number;

  @Column()
  transactionId: string;

  @Column({ default: 'PENDING' })
  status: string; // PENDING, PROCESSING, COMPLETED, FAILED, REFUNDED

  @Column({ type: 'timestamp', nullable: true })
  processedAt: Date;

  @Column({ nullable: true })
  paymentGateway: string; // STRIPE, PAYPAL, etc.

  @Column({ type: 'json', nullable: true })
  paymentDetails: any; // Datos específicos del gateway de pago

  @OneToOne(() => Sale, sale => sale.payment)
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;
}
