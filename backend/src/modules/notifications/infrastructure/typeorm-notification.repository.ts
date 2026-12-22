import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { NotificationEntity } from './notification.entity.js';
import {
  NotificationAccessDenied,
  type NotificationRepository,
  type NotificationQuery,
} from '../application/notifications.js';
import type { Notification } from '../domain/notification.model.js';

function toDomain({
  id,
  reportId,
  title,
  message,
  isRead,
  createdAt,
  readAt,
}: NotificationEntity): Notification {
  return { id, reportId, title, message, isRead, createdAt, readAt };
}

@Injectable()
export class TypeOrmNotificationRepository implements NotificationRepository {
  constructor(private readonly db: DataSource) {}
  async list(userId: string, { page, limit, isRead }: NotificationQuery) {
    const [rows, total] = await this.db.manager.findAndCount(
      NotificationEntity,
      {
        where: { userId, ...(isRead === undefined ? {} : { isRead }) },
        order: { createdAt: 'DESC', id: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
      },
    );
    return { data: rows.map(toDomain), total };
  }
  countUnread(userId: string) {
    return this.db.manager.countBy(NotificationEntity, {
      userId,
      isRead: false,
    });
  }
  async read(userId: string, id: string) {
    const repo = this.db.getRepository(NotificationEntity);
    // PostgreSQL vuelve a evaluar is_read al liberar el bloqueo de una lectura concurrente.
    await repo.update(
      { id, userId, isRead: false },
      { isRead: true, readAt: () => 'GREATEST(clock_timestamp(), created_at)' },
    );
    const row = await repo.findOneBy({ id, userId });
    if (row) return toDomain(row);
    if (await repo.existsBy({ id })) throw new NotificationAccessDenied();
    return null;
  }
}
