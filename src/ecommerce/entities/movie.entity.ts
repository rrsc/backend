import { Entity, Column, ManyToOne, JoinColumn, ManyToMany, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Product } from './product.entity';
import { Actor } from './actor.entity';
import { MovieCover } from './movie-cover.entity';

@Entity('movies')
export class Movie extends BaseEntity {
  @Column()
  title: string;

  @Column()
  director: string;

  @Column()
  format: string; // DVD, Blu-ray, Digital, 4K

  @Column('int')
  duration: number;

  @Column()
  genre: string;

  @Column('text')
  synopsis: string;

  @Column('int')
  releaseYear: number;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToMany(() => Actor, actor => actor.movies)
  actors: Actor[];

  @OneToMany(() => MovieCover, cover => cover.movie)
  covers: MovieCover[];
}
