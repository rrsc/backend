import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { PurchaseOrderItem } from './purchase-order-item.entity';
import { Supplier } from './supplier.entity';

@Entity('purchase_orders')
export class PurchaseOrder extends BaseEntity {
  @Column()
  orderNumber: string;

  @Column({ name: 'supplier_id' })
  supplierId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  totalAmount: number;

  @Column({ default: 'PENDING' })
  status: string; // PENDING, APPROVED, RECEIVED, CANCELLED

  @Column({ type: 'timestamp' })
  orderDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  expectedDeliveryDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  actualDeliveryDate: Date;

  @Column({ nullable: true })
  notes: string;

  @ManyToOne(() => Supplier, supplier => supplier.purchaseOrders)
  @JoinColumn({ name: 'supplier_id' })
  supplier: Supplier;

  @OneToMany(() => PurchaseOrderItem, item => item.purchaseOrder)
  items: PurchaseOrderItem[];
}
