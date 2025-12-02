import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Product } from '../entities/product.entity';
import { Book } from '../entities/book.entity';
import { Movie } from '../entities/movie.entity';
import { Vinyl } from '../entities/vinyl.entity';
import { CompactDisc } from '../entities/compact-disc.entity';
import { InventoryMovement } from '../entities/inventory-movement.entity';
import { CreateProductDto } from '../dto/create-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
    @InjectRepository(Movie)
    private movieRepository: Repository<Movie>,
    @InjectRepository(Vinyl)
    private vinylRepository: Repository<Vinyl>,
    @InjectRepository(CompactDisc)
    private compactDiscRepository: Repository<CompactDisc>,
    @InjectRepository(InventoryMovement)
    private inventoryMovementRepository: Repository<InventoryMovement>,
  ) {}

   async findAll(options: { 
    page: number; 
    limit: number; 
    productTypeId?: string; 
    search?: string;
    sort?: string;
  }) {
    const { page, limit, productTypeId, search, sort } = options;
    const skip = (page - 1) * limit;

    const query = this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.type', 'type');

    // Filtro por tipo de producto
    if (productTypeId) {
      query.andWhere('product.productTypeId = :productTypeId', { productTypeId });
    }

    // Búsqueda por nombre o descripción
    if (search) {
      query.andWhere(
        '(product.name ILIKE :search OR product.description ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    // Ordenamiento
    if (sort) {
      switch (sort) {
        case 'price_asc':
          query.orderBy('product.price', 'ASC');
          break;
        case 'price_desc':
          query.orderBy('product.price', 'DESC');
          break;
        case 'name_asc':
          query.orderBy('product.name', 'ASC');
          break;
        case 'name_desc':
          query.orderBy('product.name', 'DESC');
          break;
        default:
          query.orderBy('product.createdAt', 'DESC');
      }
    } else {
      query.orderBy('product.createdAt', 'DESC');
    }

    const [products, total] = await query
      .skip(skip)
      .take(limit)
      .getManyAndCount();

    return {
      data: products,
      total,
      page,
      limit, // AGREGAR LIMIT A LA RESPUESTA
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const product = await this.productRepository.findOne({
      where: { id },
      relations: ['type'],
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Buscar detalles específicos según el tipo de producto
    let details: Book | Movie | Vinyl | CompactDisc | null = null;
    switch (product.type.code) {
      case 'BOOK':
        details = await this.bookRepository.findOne({ where: { productId: id } });
        break;
      case 'MOVIE':
        details = await this.movieRepository.findOne({ where: { productId: id } });
        break;
      case 'VINYL':
        details = await this.vinylRepository.findOne({ where: { productId: id } });
        break;
      case 'CD':
        details = await this.compactDiscRepository.findOne({ where: { productId: id } });
        break;
    }

    return {
      ...product,
      details,
    };
  }

  async create(createProductDto: CreateProductDto) {
    const product = this.productRepository.create(createProductDto);
    await this.productRepository.save(product);

    // Registrar movimiento inicial de inventario
    if (createProductDto.stock > 0) {
      const movement = this.inventoryMovementRepository.create({
        productId: product.id,
        movementType: 'IN',
        quantity: createProductDto.stock,
        previousStock: 0,
        newStock: createProductDto.stock,
        reason: 'Stock inicial',
        movementDate: new Date(),
      });
      await this.inventoryMovementRepository.save(movement);
    }

    return this.findOne(product.id);
  }

  async updateStock(productId: string, quantity: number, reason: string, movementType: 'IN' | 'OUT' | 'ADJUSTMENT' = 'ADJUSTMENT') {
    const product = await this.productRepository.findOne({ where: { id: productId } });
    
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const previousStock = product.stock;
    let newStock = previousStock;

    if (movementType === 'IN') {
      newStock = previousStock + quantity;
    } else if (movementType === 'OUT') {
      if (previousStock < quantity) {
        throw new BadRequestException('Insufficient stock');
      }
      newStock = previousStock - quantity;
    } else {
      newStock = quantity;
    }

    // Actualizar stock del producto
    await this.productRepository.update(productId, { stock: newStock });

    // Registrar movimiento
    const movement = this.inventoryMovementRepository.create({
      productId,
      movementType,
      quantity: Math.abs(quantity),
      previousStock,
      newStock,
      reason,
      movementDate: new Date(),
    });
    await this.inventoryMovementRepository.save(movement);

    return { previousStock, newStock, movement };
  }

  async getInventoryHistory(productId: string, options: { page: number; limit: number }) {
    const { page, limit } = options;
    const skip = (page - 1) * limit;

    const [movements, total] = await this.inventoryMovementRepository.findAndCount({
      where: { productId },
      relations: ['product'],
      skip,
      take: limit,
      order: { movementDate: 'DESC' },
    });

    return {
      data: movements,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }
}
