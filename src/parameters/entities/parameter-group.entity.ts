import { Entity, Column, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Parameter } from './parameter.entity';

@Entity('parameter_groups')
export class ParameterGroup extends BaseEntity {
  @Column()
  code: string;

  @Column()
  description: string;

  @OneToMany(() => Parameter, parameter => parameter.group)
  parameters: Parameter[];
}