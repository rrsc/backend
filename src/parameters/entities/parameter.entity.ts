import { Entity, Column, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { ParameterGroup } from './parameter-group.entity';

@Entity('parameters')
export class Parameter extends BaseEntity {
  @Column()
  code: string;

  @Column()
  description: string;

  @Column('text')
  value: string;

  @Column({ name: 'group_id' })
  groupId: string;

  @ManyToOne(() => ParameterGroup)
  @JoinColumn({ name: 'group_id' })
  group: ParameterGroup;
}
