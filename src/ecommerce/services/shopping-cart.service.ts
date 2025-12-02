import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ShoppingCart } from '../entities/shopping-cart.entity';
import { Customer } from '../entities/customer.entity';
import { Product } from '../entities/product.entity';
import { CartItem } from '../entities/cart-item.entity';

@Injectable()
export class ShoppingCartService {
  constructor(
    @InjectRepository(ShoppingCart)
    private shoppingCartRepository: Repository<ShoppingCart>,
    @InjectRepository(CartItem)
    private cartItemRepository: Repository<CartItem>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async getOrCreateCart(customerId: string): Promise<ShoppingCart> {
    let cart = await this.shoppingCartRepository.findOne({
      where: { customerId, status: 'ACTIVE' },
      relations: ['items', 'items.product'],
    });

    if (!cart) {
      const customer = await this.customerRepository.findOne({ where: { id: customerId } });
      if (!customer) {
        throw new NotFoundException('Customer not found');
      }

      cart = this.shoppingCartRepository.create({
        customerId,
        status: 'ACTIVE',
        lastActivity: new Date(),
      });
      await this.shoppingCartRepository.save(cart);
    }

    return cart;
  }

  async addItemToCart(customerId: string, productId: string, quantity: number): Promise<ShoppingCart> {
    const cart = await this.getOrCreateCart(customerId);
    const product = await this.productRepository.findOne({ where: { id: productId } });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.stock < quantity) {
      throw new Error('Insufficient stock');
    }

    // Buscar si el producto ya está en el carrito
    const existingItem = await this.cartItemRepository.findOne({
      where: { shoppingCartId: cart.id, productId },
    });

    if (existingItem) {
      existingItem.quantity += quantity;
      await this.cartItemRepository.save(existingItem);
    } else {
      const cartItem = this.cartItemRepository.create({
        shoppingCartId: cart.id,
        productId,
        quantity,
        unitPrice: product.price,
      });
      await this.cartItemRepository.save(cartItem);
    }

    // Actualizar última actividad
    cart.lastActivity = new Date();
    await this.shoppingCartRepository.save(cart);

    return this.getOrCreateCart(customerId);
  }

  async updateCartItem(customerId: string, productId: string, quantity: number): Promise<ShoppingCart> {
    const cart = await this.getOrCreateCart(customerId);
    
    if (quantity <= 0) {
      await this.removeItemFromCart(customerId, productId);
      return this.getOrCreateCart(customerId);
    }

    const product = await this.productRepository.findOne({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.stock < quantity) {
      throw new Error('Insufficient stock');
    }

    const cartItem = await this.cartItemRepository.findOne({
      where: { shoppingCartId: cart.id, productId },
    });

    if (cartItem) {
      cartItem.quantity = quantity;
      await this.cartItemRepository.save(cartItem);
    }

    cart.lastActivity = new Date();
    await this.shoppingCartRepository.save(cart);

    return this.getOrCreateCart(customerId);
  }

  async removeItemFromCart(customerId: string, productId: string): Promise<ShoppingCart> {
    const cart = await this.getOrCreateCart(customerId);
    
    await this.cartItemRepository.delete({
      shoppingCartId: cart.id,
      productId,
    });

    cart.lastActivity = new Date();
    await this.shoppingCartRepository.save(cart);

    return this.getOrCreateCart(customerId);
  }

  async clearCart(customerId: string): Promise<void> {
    const cart = await this.getOrCreateCart(customerId);
    await this.cartItemRepository.delete({ shoppingCartId: cart.id });
    
    cart.lastActivity = new Date();
    await this.shoppingCartRepository.save(cart);
  }

  async convertCartToSale(customerId: string): Promise<any> {
    const cart = await this.getOrCreateCart(customerId);
    
    if (!cart.items || cart.items.length === 0) {
      throw new Error('Cart is empty');
    }

    // Calcular totales
    const items = cart.items.map(item => ({
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.quantity * item.unitPrice,
    }));

    const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
    const taxAmount = totalAmount * 0.18; // 18% de impuesto
    const finalAmount = totalAmount + taxAmount;

    // Aquí se integraría con el SalesService para crear la venta
    // Por ahora retornamos los datos para la venta
    return {
      customerId,
      items,
      totalAmount,
      taxAmount,
      finalAmount,
      cartId: cart.id,
    };
  }
}
