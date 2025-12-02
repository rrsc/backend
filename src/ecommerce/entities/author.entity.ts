import { Entity, Column, ManyToMany, JoinTable } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Book } from './book.entity';

@Entity('authors')
export class Author extends BaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  biography: string;

  @Column({ nullable: true })
  nationality: string;

  @Column({ type: 'date', nullable: true })
  birthDate: Date;

  @Column({ type: 'date', nullable: true })
  deathDate: Date;

  @ManyToMany(() => Book, book => book.authors)
  @JoinTable({
    name: 'book_authors',
    joinColumn: { name: 'author_id', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'book_id', referencedColumnName: 'id' },
  })
  books: Book[];
}
