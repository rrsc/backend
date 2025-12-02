import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vinyl } from '../entities/vinyl.entity';
import { Product } from '../entities/product.entity';
import { CreateVinylDto } from '../dto/create-vinyl.dto';

@Injectable()
export class VinylsService {
  constructor(
    @InjectRepository(Vinyl)
    private vinylRepository: Repository<Vinyl>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const query = this.vinylRepository
      .createQueryBuilder('vinyl')
      .leftJoinAndSelect('vinyl.product', 'product');

    if (search) {
      query.where(
        '(vinyl.albumName ILIKE :search OR vinyl.artist ILIKE :search OR vinyl.musicType ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [vinyls, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('vinyl.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: vinyls,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const vinyl = await this.vinylRepository.findOne({
      where: { id },
      relations: ['product'],
    });

    if (!vinyl) {
      throw new NotFoundException('Vinyl not found');
    }

    return vinyl;
  }

  async create(createVinylDto: CreateVinylDto) {
    const product = await this.productRepository.findOne({
      where: { id: createVinylDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Verificar si ya existe un vinilo con el mismo artista y álbum
    const existingVinyl = await this.vinylRepository.findOne({
      where: {
        artist: createVinylDto.artist,
        albumName: createVinylDto.albumName,
        year: createVinylDto.year,
      },
    });

    if (existingVinyl) {
      throw new ConflictException('A vinyl with this artist, album and year already exists');
    }

    const vinyl = this.vinylRepository.create(createVinylDto);
    return this.vinylRepository.save(vinyl);
  }

  async update(id: string, updateVinylDto: CreateVinylDto) {
    const vinyl = await this.findOne(id);

    // Verificar duplicados (excluyendo el actual)
    if (updateVinylDto.artist || updateVinylDto.albumName || updateVinylDto.year) {
      const existingVinyl = await this.vinylRepository.findOne({
        where: {
          artist: updateVinylDto.artist,
          albumName: updateVinylDto.albumName,
          year: updateVinylDto.year,
        },
      });

      if (existingVinyl && existingVinyl.id !== id) {
        throw new ConflictException('A vinyl with this artist, album and year already exists');
      }
    }

    await this.vinylRepository.update(id, updateVinylDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.vinylRepository.delete(id);
    return { message: 'Vinyl deleted successfully' };
  }
}
