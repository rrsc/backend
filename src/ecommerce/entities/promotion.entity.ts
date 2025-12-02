import { Entity, Column, ManyToMany, JoinTable, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Product } from './product.entity';
import { PromotionUsage } from './promotion-usages.entity';

@Entity('promotions')
export class Promotion extends BaseEntity {
  @Column()
  name: string;

  @Column()
  description: string;

  @Column()
  type: string; // PERCENTAGE, FIXED_AMOUNT, BUY_X_GET_Y, BUNDLE, VOLUME_DISCOUNT

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  discountPercentage: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  discountAmount: number;

  @Column('int', { nullable: true })
  buyQuantity: number;

  @Column('int', { nullable: true })
  getQuantity: number;

  // NUEVO: Configuración para descuentos por volumen
  @Column('json', { nullable: true })
  volumeDiscountTiers: VolumeDiscountTier[];

  @Column({ type: 'timestamp' })
  startDate: Date;

  @Column({ type: 'timestamp' })
  endDate: Date;

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  usageLimit: number;

  @Column({ default: 0 })
  usedCount: number;

  @Column({ default: false })
  isAutomatic: boolean;

  // Productos a los que aplica la promoción
  @ManyToMany(() => Product)
  @JoinTable({
    name: 'promotion_products',
    joinColumn: { name: 'promotion_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'product_id', referencedColumnName: 'id' },
  })
  applicableProducts: Product[];

  // Productos que se regalan
  @ManyToMany(() => Product)
  @JoinTable({
    name: 'promotion_free_products',
    joinColumn: { name: 'promotion_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'product_id', referencedColumnName: 'id' },
  })
  freeProducts: Product[];

  @OneToMany(() => PromotionUsage, usage => usage.promotion)
  usages: PromotionUsage[];
}

// NUEVA INTERFAZ PARA DESCUENTOS POR VOLUMEN
export interface VolumeDiscountTier {
  minQuantity: number;
  discountPercentage: number;
  discountAmount?: number;
}
