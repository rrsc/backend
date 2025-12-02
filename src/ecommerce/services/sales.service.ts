import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Sale } from '../entities/sale.entity';
import { SaleItem } from '../entities/sale-item.entity';
import { Customer } from '../entities/customer.entity';
import { Product } from '../entities/product.entity';
import { InventoryMovement } from '../entities/inventory-movement.entity';
import { CreateSaleDto, SaleItemDto } from '../dto/create-sale.dto';
import { ProductsService } from './products.service';

@Injectable()
export class SalesService {
  constructor(
    @InjectRepository(Sale)
    private saleRepository: Repository<Sale>,
    @InjectRepository(SaleItem)
    private saleItemRepository: Repository<SaleItem>,
    @InjectRepository(Customer)
    private customerRepository: Repository<Customer>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(InventoryMovement)
    private inventoryMovementRepository: Repository<InventoryMovement>,
    private productsService: ProductsService,
  ) {}

  async create(createSaleDto: CreateSaleDto) {
    // Verificar que el cliente existe
    const customer = await this.customerRepository.findOne({ 
      where: { id: createSaleDto.customerId } 
    });
    
    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    // Verificar stock y calcular totales
    let totalAmount = 0;
    let taxAmount = 0;
    const taxRate = 0.18; // 18% de IGV

    // Calcular subtotales y verificar stock
    const itemsWithSubtotals: (SaleItemDto & { subtotal: number })[] = [];

    for (const item of createSaleDto.items) {
      const product = await this.productRepository.findOne({ 
        where: { id: item.productId } 
      });

      if (!product) {
        throw new NotFoundException(`Product ${item.productId} not found`);
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(`Insufficient stock for product ${product.name}`);
      }

      const subtotal = item.quantity * item.unitPrice;
      totalAmount += subtotal;

      itemsWithSubtotals.push({
        ...item,
        subtotal,
      });
    }

    taxAmount = totalAmount * taxRate;
    const finalAmount = totalAmount + taxAmount;

    // Generar número de venta si no se proporciona
    const saleNumber = createSaleDto.saleNumber || `SALE-${Date.now()}`;

    // Crear la venta
    const sale = this.saleRepository.create({
      saleNumber,
      saleDate: new Date(createSaleDto.saleDate),
      totalAmount,
      taxAmount,
      finalAmount,
      customerId: createSaleDto.customerId,
      status: 'COMPLETED',
    });

    await this.saleRepository.save(sale);

    // Crear items de venta y actualizar stock
    for (const itemData of itemsWithSubtotals) {
      const saleItem = this.saleItemRepository.create({
        saleId: sale.id,
        productId: itemData.productId,
        quantity: itemData.quantity,
        unitPrice: itemData.unitPrice,
        subtotal: itemData.subtotal,
      });

      await this.saleItemRepository.save(saleItem);

      // Actualizar stock
      await this.productsService.updateStock(
        itemData.productId, 
        itemData.quantity, 
        `Venta ${saleNumber}`, 
        'OUT'
      );
    }

    return this.findOne(sale.id);
  }

  async findAll(options: { page: number; limit: number; customerId?: string }) {
    const { page, limit, customerId } = options;
    const skip = (page - 1) * limit;

    const where: any = {};
    if (customerId) {
      where.customerId = customerId;
    }

    const [sales, total] = await this.saleRepository.findAndCount({
      where,
      relations: ['customer', 'items', 'items.product'],
      skip,
      take: limit,
      order: { saleDate: 'DESC' },
    });

    return {
      data: sales,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const sale = await this.saleRepository.findOne({
      where: { id },
      relations: ['customer', 'items', 'items.product', 'items.product.type'],
    });

    if (!sale) {
      throw new NotFoundException('Sale not found');
    }

    return sale;
  }

  async getSalesReport(startDate: string, endDate: string) {
    const query = this.saleRepository
      .createQueryBuilder('sale')
      .leftJoinAndSelect('sale.items', 'items')
      .leftJoinAndSelect('items.product', 'product')
      .where('sale.saleDate BETWEEN :startDate AND :endDate', { 
        startDate, 
        endDate: `${endDate} 23:59:59` 
      })
      .andWhere('sale.status = :status', { status: 'COMPLETED' });

    const sales = await query.getMany();

    const totalSales = sales.length;
    const totalRevenue = sales.reduce((sum, sale) => sum + parseFloat(sale.finalAmount.toString()), 0);
    const totalItems = sales.reduce((sum, sale) => sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);

    // Productos más vendidos
    const productSales: { [key: string]: { product: any; quantity: number; revenue: number } } = {};

    sales.forEach(sale => {
      sale.items.forEach(item => {
        const productId = item.productId;
        if (!productSales[productId]) {
          productSales[productId] = {
            product: item.product,
            quantity: 0,
            revenue: 0,
          };
        }
        productSales[productId].quantity += item.quantity;
        productSales[productId].revenue += item.subtotal;
      });
    });

    const topProducts = Object.values(productSales)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 10);

    return {
      period: { startDate, endDate },
      summary: {
        totalSales,
        totalRevenue,
        totalItems,
        averageSale: totalRevenue / (totalSales || 1), // Evitar división por cero
      },
      topProducts,
      sales,
    };
  }
}
