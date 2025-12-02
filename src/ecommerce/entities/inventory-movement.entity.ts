import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Product } from './product.entity';

@Entity('inventory_movements')
export class InventoryMovement extends BaseEntity {
  @Column({ name: 'product_id' })
  productId: string;

  @Column()
  movementType: string; // IN (entrada), OUT (salida), ADJUSTMENT (ajuste)

  @Column('int')
  quantity: number;

  @Column('int')
  previousStock: number;

  @Column('int')
  newStock: number;

  @Column('text', { nullable: true })
  reason: string;

  @Column({ type: 'timestamp' })
  movementDate: Date;

  @Column({ nullable: true })
  reference: string; // Número de factura, orden, etc.

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
