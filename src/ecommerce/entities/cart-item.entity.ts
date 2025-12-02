import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { ShoppingCart } from './shopping-cart.entity';
import { Product } from './product.entity';

@Entity('cart_items')
export class CartItem extends BaseEntity {
  @Column({ name: 'shopping_cart_id' })
  shoppingCartId: string;

  @Column({ name: 'product_id' })
  productId: string;

  @Column('int')
  quantity: number;

  @Column('decimal', { precision: 10, scale: 2 })
  unitPrice: number;

  @ManyToOne(() => ShoppingCart, shoppingCart => shoppingCart.items, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'shopping_cart_id' })
  shoppingCart: ShoppingCart;

  @ManyToOne(() => Product)
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
