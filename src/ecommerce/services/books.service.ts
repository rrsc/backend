import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';
import { Book } from '../entities/book.entity';
import { Product } from '../entities/product.entity';
import { CreateBookDto } from '../dto/create-book.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private bookRepository: Repository<Book>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const query = this.bookRepository
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.product', 'product');

    if (search) {
      query.where(
        '(book.title ILIKE :search OR book.author ILIKE :search OR book.isbn ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [books, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('book.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: books,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const book = await this.bookRepository.findOne({
      where: { id },
      relations: ['product'],
    });

    if (!book) {
      throw new NotFoundException('Book not found');
    }

    return book;
  }

  async create(createBookDto: CreateBookDto) {
    // Verificar si el producto existe
    const product = await this.productRepository.findOne({
      where: { id: createBookDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Verificar si ya existe un libro con el mismo ISBN
    const existingBook = await this.bookRepository.findOne({
      where: { isbn: createBookDto.isbn },
    });

    if (existingBook) {
      throw new ConflictException('A book with this ISBN already exists');
    }

    const book = this.bookRepository.create(createBookDto);
    return this.bookRepository.save(book);
  }

  async update(id: string, updateBookDto: CreateBookDto) {
    const book = await this.findOne(id);

    // Verificar duplicados de ISBN (excluyendo el actual)
    if (updateBookDto.isbn && updateBookDto.isbn !== book.isbn) {
      const existingBook = await this.bookRepository.findOne({
        where: { isbn: updateBookDto.isbn },
      });

      if (existingBook) {
        throw new ConflictException('A book with this ISBN already exists');
      }
    }

    await this.bookRepository.update(id, updateBookDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    const book = await this.findOne(id);
    await this.bookRepository.delete(id);
    return { message: 'Book deleted successfully' };
  }
}