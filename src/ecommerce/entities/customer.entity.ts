import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Sale } from './sale.entity';
import { ShoppingCart } from './shopping-cart.entity'; // Agregar esta importación

@Entity('customers')
export class Customer extends BaseEntity {
  @Column()
  identification: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  country: string;

  @OneToMany(() => Sale, sale => sale.customer)
  sales: Sale[];

  // AGREGAR ESTA RELACIÓN
  @OneToMany(() => ShoppingCart, shoppingCart => shoppingCart.customer)
  shoppingCarts: ShoppingCart[];
}
