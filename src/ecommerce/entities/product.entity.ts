import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { ProductType } from './product-type.entity';

@Entity('products')
export class Product extends BaseEntity {
  @Column()
  name: string;

  @Column()
  description: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price: number;

  @Column({ default: 0 })
  stock: number;

  @Column({ default: true })
  isActive: boolean;

  @Column({ name: 'product_type_id' })
  productTypeId: string;

  @ManyToOne(() => ProductType, productType => productType.products)
  @JoinColumn({ name: 'product_type_id' })
  type: ProductType;
}
