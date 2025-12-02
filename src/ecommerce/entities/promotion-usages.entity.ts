import { Entity, Column, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Promotion } from './promotion.entity';
import type { VolumeDiscountTier } from './promotion.entity';
import { Sale } from './sale.entity';
import { Customer } from './customer.entity';

@Entity('promotion_usages')
export class PromotionUsage extends BaseEntity {
  @Column({ name: 'promotion_id' })
  promotionId: string;

  @Column({ name: 'sale_id' })
  saleId: string;

  @Column({ name: 'customer_id' })
  customerId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  discountApplied: number;

  @Column('json', { nullable: true })
  appliedTier: VolumeDiscountTier; // NUEVO: Tier aplicado

  @ManyToOne(() => Promotion, promotion => promotion.usages)
  @JoinColumn({ name: 'promotion_id' })
  promotion: Promotion;

  @ManyToOne(() => Sale)
  @JoinColumn({ name: 'sale_id' })
  sale: Sale;

  @ManyToOne(() => Customer)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;
}
