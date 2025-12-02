import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { CompactDisc } from './compact-disc.entity';
import { Vinyl } from './vinyl.entity';
import { MusicAlbum } from './music-album.entity';

@Entity('music_covers')
export class MusicCover extends BaseEntity {
  @Column()
  imageUrl: string;

  @Column()
  imageType: string; // FRONT, BACK, INSIDE, BOOKLET

  @Column({ nullable: true })
  description: string;

  @Column({ name: 'compact_disc_id', nullable: true })
  compactDiscId: string;

  @Column({ name: 'vinyl_id', nullable: true })
  vinylId: string;

  @Column({ name: 'album_id', nullable: true })
  albumId: string;

  @ManyToOne(() => CompactDisc, cd => cd.covers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'compact_disc_id' })
  compactDisc: CompactDisc;

  @ManyToOne(() => Vinyl, vinyl => vinyl.covers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'vinyl_id' })
  vinyl: Vinyl;

  @ManyToOne(() => MusicAlbum, album => album.covers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'album_id' })
  album: MusicAlbum;
}
