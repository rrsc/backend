import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Movie } from './movie.entity';

@Entity('movie_covers')
export class MovieCover extends BaseEntity {
  @Column({ name: 'movie_id' })
  movieId: string;

  @Column()
  imageUrl: string;

  @Column()
  imageType: string; // FRONT, BACK, INSIDE

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Movie, movie => movie.covers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'movie_id' })
  movie: Movie;
}
