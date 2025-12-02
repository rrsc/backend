import { Entity, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Product } from './product.entity';
import { MusicAlbum } from './music-album.entity';
import { MusicCover } from './music-cover.entity';

@Entity('vinyls')
export class Vinyl extends BaseEntity {
  @Column()
  albumName: string;

  @Column()
  artist: string;

  @Column()
  musicType: string; // Rock, Pop, Jazz, Classical, etc.

  @Column('int')
  year: number;

  @Column()
  label: string;

  @Column('text')
  tracklist: string;

  @Column('int')
  totalTracks: number;

  @Column() // 7", 10", 12"
  vinylSize: string;

  @Column() // 33 RPM, 45 RPM, 78 RPM
  speed: string;

  @Column({ name: 'product_id' })
  productId: string;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'product_id' })
  product: Product;

  @ManyToOne(() => MusicAlbum, album => album.vinyls, { nullable: true })
  @JoinColumn({ name: 'album_id' })
  album: MusicAlbum;

  @OneToMany(() => MusicCover, cover => cover.vinyl)
  covers: MusicCover[];
}
