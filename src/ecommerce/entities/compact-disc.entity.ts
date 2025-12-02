import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Product } from './product.entity';
import { MusicAlbum } from './music-album.entity';
import { MusicCover } from './music-cover.entity';

@Entity('compact_discs')
export class CompactDisc extends BaseEntity {
  @Column()
  albumName: string;

  @Column()
  artist: string;

  @Column()
  genre: string;

  @Column('int')
  year: number;

  @Column()
  label: string;

  @Column('text')
  tracklist: string;

  @Column('int')
  totalTracks: number;

  @Column('int')
  totalDiscs: number; // Para colecciones de múltiples discos

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => MusicAlbum, album => album.cds, { nullable: true })
  @JoinColumn({ name: 'album_id' })
  album: MusicAlbum;

  @OneToMany(() => MusicCover, cover => cover.compactDisc)
  covers: MusicCover[];
}
