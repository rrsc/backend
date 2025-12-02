import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Customer } from './customer.entity';
import { CartItem } from './cart-item.entity';

@Entity('shopping_carts')
export class ShoppingCart extends BaseEntity {
  @Column({ name: 'customer_id' })
  customerId: string;

  @Column({ default: 'ACTIVE' })
  status: string; // ACTIVE, ABANDONED, COMPLETED

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  lastActivity: Date;

  @ManyToOne(() => Customer, customer => customer.shoppingCarts)
  @JoinColumn({ name: 'customer_id' })
  customer: Customer;

  @OneToMany(() => CartItem, cartItem => cartItem.shoppingCart)
  items: CartItem[];
}
