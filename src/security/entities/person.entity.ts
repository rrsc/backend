import { Entity, Column, OneToOne } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { User } from './user.entity';

@Entity('persons')
export class Person extends BaseEntity {
  @Column()
  identification: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column()
  email: string;

  @Column({ nullable: true })
  phone: string;

  @OneToOne(() => User, user => user.person)
  user: User;
}
