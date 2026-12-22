import {
  Column,
  CreateDateColumn,
  PrimaryGeneratedColumn,
  Entity,
  UpdateDateColumn,
  JoinColumn,
  ManyToOne,
  DeleteDateColumn,
} from 'typeorm';
import { UserEntity } from '../../../../users/infrastructure/persistence/entities/user.entity.js';
import type { ReportStatus } from '../../../domain/types/report-status.type.js';
import { CategoryEntity } from '../../../../categories/infrastructure/persistence/entities/category.entity.js';
import type { ReportPriority } from '../../../domain/types/report-priority.type.js';

@Entity('reports')
export class ReportEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tracking_code', type: 'varchar', length: 20, unique: true })
  trackingCode!: string;

  @Column({ name: 'reporter_id', type: 'uuid' })
  reporterId!: string;

  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'reporter_id' })
  reporter!: UserEntity;

  @Column({ name: 'category_id', type: 'uuid' })
  categoryId!: string;

  @ManyToOne(() => CategoryEntity, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'category_id' })
  category!: CategoryEntity;

  @Column({ name: 'title', type: 'varchar', length: 150 })
  title!: string;

  @Column({ name: 'description', type: 'text' })
  description!: string;

  @Column({
    name: 'current_status',
    type: 'varchar',
    length: 30,
    default: 'pending',
  })
  currentStatus!: ReportStatus;

  @Column({ name: 'priority', type: 'varchar', length: 20, default: 'medium' })
  priority!: ReportPriority;

  @Column({ name: 'latitude', type: 'numeric', precision: 9, scale: 6 })
  latitude!: number;

  @Column({ name: 'longitude', type: 'numeric', precision: 9, scale: 6 })
  longitude!: number;

  @Column({
    name: 'address_reference',
    type: 'varchar',
    length: 255,
    nullable: true,
  })
  addressReference!: string | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt!: Date;

  @DeleteDateColumn({ name: 'deleted_at', type: 'timestamptz' })
  deletedAt!: Date | null;
}
