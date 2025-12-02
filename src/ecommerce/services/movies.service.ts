import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from '../entities/movie.entity';
import { Product } from '../entities/product.entity';
import { CreateMovieDto } from '../dto/create-movie.dto';

@Injectable()
export class MoviesService {
  constructor(
    @InjectRepository(Movie)
    private movieRepository: Repository<Movie>,
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findAll(options: { page: number; limit: number; search?: string }) {
    const { page, limit, search } = options;
    const skip = (page - 1) * limit;

    const query = this.movieRepository
      .createQueryBuilder('movie')
      .leftJoinAndSelect('movie.product', 'product');

    if (search) {
      query.where(
        '(movie.title ILIKE :search OR movie.director ILIKE :search OR movie.genre ILIKE :search)',
        { search: `%${search}%` }
      );
    }

    const [movies, total] = await query
      .skip(skip)
      .take(limit)
      .orderBy('movie.createdAt', 'DESC')
      .getManyAndCount();

    return {
      data: movies,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findOne(id: string) {
    const movie = await this.movieRepository.findOne({
      where: { id },
      relations: ['product'],
    });

    if (!movie) {
      throw new NotFoundException('Movie not found');
    }

    return movie;
  }

  async create(createMovieDto: CreateMovieDto) {
    const product = await this.productRepository.findOne({
      where: { id: createMovieDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const movie = this.movieRepository.create(createMovieDto);
    return this.movieRepository.save(movie);
  }

  async update(id: string, updateMovieDto: CreateMovieDto) {
    await this.findOne(id);
    await this.movieRepository.update(id, updateMovieDto);
    return this.findOne(id);
  }

  async remove(id: string) {
    await this.findOne(id);
    await this.movieRepository.delete(id);
    return { message: 'Movie deleted successfully' };
  }
}