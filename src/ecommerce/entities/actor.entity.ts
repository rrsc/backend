import { Entity, Column, ManyToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Movie } from './movie.entity';

@Entity('actors')
export class Actor extends BaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  biography: string;

  @Column({ nullable: true })
  nationality: string;

  @Column({ type: 'date', nullable: true })
  birthDate: Date;

  @ManyToMany(() => Movie, movie => movie.actors)
  movies: Movie[];
}
