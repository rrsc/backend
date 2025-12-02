import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Book } from './book.entity';

@Entity('book_covers')
export class BookCover extends BaseEntity {
  @Column({ name: 'book_id' })
  bookId: string;

  @Column()
  imageUrl: string;

  @Column()
  imageType: string; // FRONT, BACK, SPINE, INSIDE

  @Column({ nullable: true })
  description: string;

  @ManyToOne(() => Book, book => book.covers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'book_id' })
  book: Book;
}
