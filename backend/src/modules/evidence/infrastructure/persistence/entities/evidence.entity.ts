import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { UserEntity } from '../../../../users/infrastructure/persistence/entities/user.entity.js';
import { ReportEntity } from '../../../../reports/infrastructure/persistence/entities/report.entity.js';
import type {
  Evidence,
  EvidenceType,
} from '../../../domain/models/evidence.model.js';
@Entity('report_evidences')
export class EvidenceEntity implements Evidence {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'report_id', type: 'uuid' }) reportId!: string;
  @ManyToOne(() => ReportEntity, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'report_id' })
  report!: ReportEntity;
  @Column({ name: 'uploaded_by_id', type: 'uuid' }) uploadedById!: string;
  @ManyToOne(() => UserEntity, {
    nullable: false,
    onDelete: 'RESTRICT',
    onUpdate: 'CASCADE',
  })
  @JoinColumn({ name: 'uploaded_by_id' })
  uploadedBy!: UserEntity;
  @Column({ name: 'file_url', length: 500 }) fileUrl!: string;
  @Column({ name: 'storage_key', length: 255, unique: true })
  storageKey!: string;
  @Column({ name: 'mime_type', length: 100 }) mimeType!: string;
  @Column({ name: 'file_size_bytes', type: 'integer' }) fileSizeBytes!: number;
  @Column({
    name: 'evidence_type',
    type: 'varchar',
    length: 30,
    default: 'initial',
  })
  type!: EvidenceType;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
}
