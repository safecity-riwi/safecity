import {
  Column,
  Entity,
  PrimaryGeneratedColumn,
  CreateDateColumn,
} from 'typeorm';
import type { Notification } from '../domain/notification.model.js';

@Entity('notifications')
export class NotificationEntity implements Notification {
  @PrimaryGeneratedColumn('uuid') id!: string;
  @Column({ name: 'user_id', type: 'uuid', select: false }) userId!: string;
  @Column({ name: 'history_id', type: 'uuid', nullable: true, select: false })
  historyId!: string | null;
  @Column({ name: 'report_id', type: 'uuid' }) reportId!: string;
  @Column({ length: 150 }) title!: string;
  @Column({ type: 'text' }) message!: string;
  @Column({ name: 'is_read', default: false }) isRead!: boolean;
  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt!: Date;
  @Column({ name: 'read_at', type: 'timestamptz', nullable: true })
  readAt!: Date | null;
}
