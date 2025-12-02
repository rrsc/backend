import { Entity, Column, OneToOne, JoinColumn, OneToMany } from 'typeorm';
import { BaseEntity } from '../../shared/base.entity';
import { Person } from './person.entity';
import { UserRole } from './user-role.entity';
import { Session } from './session.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  username: string;

  @Column()
  password: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ name: 'person_id' })
  personId: string;

  @Column({ nullable: true })
  twoFactorSecret: string;

  @Column({ default: false })
  isTwoFactorEnabled: boolean;

  @OneToOne(() => Person, person => person.user)
  @JoinColumn({ name: 'person_id' })
  person: Person;

  @OneToMany(() => UserRole, userRole => userRole.user)
  userRoles: UserRole[];

  @OneToMany(() => Session, session => session.user)
  sessions: Session[];
}
