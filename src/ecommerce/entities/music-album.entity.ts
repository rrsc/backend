import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { CompactDisc } from './compact-disc.entity';
import { Vinyl } from './vinyl.entity';
import { MusicCover } from './music-cover.entity';

@Entity('music_albums')
export class MusicAlbum extends BaseEntity {
  @Column()
  name: string;

  @Column()
  description: string;

  @Column('int')
  totalDiscs: number;

  @Column('int')
  totalTracks: number;

  @Column('int')
  releaseYear: number;

  @OneToMany(() => CompactDisc, cd => cd.album)
  cds: CompactDisc[];

  @OneToMany(() => Vinyl, vinyl => vinyl.album)
  vinyls: Vinyl[];

  @OneToMany(() => MusicCover, cover => cover.album)
  covers: MusicCover[];
}
