import { Entity, Column, ManyToOne, JoinColumn, ManyToMany, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Product } from './product.entity';
import { Author } from './author.entity';
import { BookCover } from './book-cover.entity';

@Entity('books')
export class Book extends BaseEntity {
  @Column()
  title: string;

  @Column('text')
  synopsis: string;

  @Column('int')
  pages: number;

  @Column()
  isbn: string;

  @Column()
  language: string;

  @Column()
  publisher: string;

  @Column('int')
  publicationYear: number;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToMany(() => Author, author => author.books)
  authors: Author[];

  @OneToMany(() => BookCover, cover => cover.book)
  covers: BookCover[];
}
