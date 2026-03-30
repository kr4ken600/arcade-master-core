import { Arcade } from 'src/arcades/entities/arcade.entity';
import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class Invitation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  code: string;

  @Column({ default: 1 })
  maxUses: number;

  @Column({ default: 0 })
  currentUses: number;

  @ManyToOne(() => Arcade, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'arcadeId' })
  arcade: Arcade;

  @Column()
  arcadeId: number;

  @CreateDateColumn()
  createdAt: Date;
}
