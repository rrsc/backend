import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CompactDisc } from '../entities/compact-disc.entity';
import { Product } from '../entities/product.entity';
import { CreateCompactDiscDto } from '../dto/create-compact-disc.dto';

@Injectable()
export class CompactDiscsService {
  constructor(
    @InjectRepository(CompactDisc)
    private compactDiscRepository: Repository<CompactDisc>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const query = this.compactDiscRepository
      .createQueryBuilder('cd')
      .leftJoinAndSelect('cd.product', 'product');

    if (search) {
      query.where(
        '(cd.albumName ILIKE :search OR cd.artist ILIKE :search OR cd.genre ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [cds, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('cd.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: cds,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const cd = await this.compactDiscRepository.findOne({
      where: { id },
      relations: ['product'],
    });

    if (!cd) {
      throw new NotFoundException('Compact disc not found');
    }

    return cd;
  }

  async create(createCompactDiscDto: CreateCompactDiscDto) {
    const product = await this.productRepository.findOne({
      where: { id: createCompactDiscDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Verificar si ya existe un CD con el mismo artista y álbum
    const existingCD = await this.compactDiscRepository.findOne({
      where: {
        artist: createCompactDiscDto.artist,
        albumName: createCompactDiscDto.albumName,
        year: createCompactDiscDto.year,
      },
    });

    if (existingCD) {
      throw new ConflictException('A CD with this artist, album and year already exists');
    }

    const cd = this.compactDiscRepository.create(createCompactDiscDto);
    return this.compactDiscRepository.save(cd);
  }

  async update(id: string, updateCompactDiscDto: CreateCompactDiscDto) {
    const cd = await this.findOne(id);

    // Verificar duplicados (excluyendo el actual)
    if (updateCompactDiscDto.artist || updateCompactDiscDto.albumName || updateCompactDiscDto.year) {
      const existingCD = await this.compactDiscRepository.findOne({
        where: {
          artist: updateCompactDiscDto.artist,
          albumName: updateCompactDiscDto.albumName,
          year: updateCompactDiscDto.year,
        },
      });

      if (existingCD && existingCD.id !== id) {
        throw new ConflictException('A CD with this artist, album and year already exists');
      }
    }

    await this.compactDiscRepository.update(id, updateCompactDiscDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.compactDiscRepository.delete(id);
    return { message: 'Compact disc deleted successfully' };
  }
}
