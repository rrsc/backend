import { Entity, Column } from 'typeorm';

@Entity('casbin_rules')
export class CasbinRule {
  @Column({ primary: true })
  id: number;

  @Column()
  ptype: string;

  @Column()
  v0: string;

  @Column()
  v1: string;

  @Column()
  v2: string;

  @Column()
  v3: string;

  @Column()
  v4: string;

  @Column()
  v5: string;
}