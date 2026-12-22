import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserEntity } from '../../../../users/infrastructure/persistence/entities/user.entity.js';
import { ReportEntity } from './report.entity.js';
import type { ReportAssignment } from '../../../domain/models/report-assignment.model.js';

@Entity('report_assignments')
export class ReportAssignmentEntity implements ReportAssignment {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'report_id', type: 'uuid' }) reportId!: string;
  @ManyToOne(() => ReportEntity, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'report_id',
    foreignKeyConstraintName: 'fk_report_assignments_report',
  })
  report!: ReportEntity;
  @Column({ name: 'operator_id', type: 'uuid' }) operatorId!: string;
  @ManyToOne(() => UserEntity, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'operator_id',
    foreignKeyConstraintName: 'fk_report_assignments_operator',
  })
  operator!: UserEntity;
  @Column({ name: 'assigned_by_id', type: 'uuid' }) assignedById!: string;
  @ManyToOne(() => UserEntity, {
    nullable: false,
    onUpdate: 'CASCADE',
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'assigned_by_id',
    foreignKeyConstraintName: 'fk_report_assignments_assigned_by',
  })
  assignedBy!: UserEntity;
  @Column({ name: 'is_active', default: true }) isActive!: boolean;
  @Column({ type: 'text', nullable: true }) notes!: string | null;
  @CreateDateColumn({ name: 'assigned_at', type: 'timestamptz' })
  assignedAt!: Date;
  @Column({ name: 'unassigned_at', type: 'timestamptz', nullable: true })
  unassignedAt!: Date | null;
}
