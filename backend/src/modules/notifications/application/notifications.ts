import type { Notification } from '../domain/notification.model.js';

export const NOTIFICATIONS = Symbol('NOTIFICATIONS');
export interface NotificationQuery {
  page: number;
  limit: number;
  isRead?: boolean;
}
export interface NotificationRepository {
  list(
    userId: string,
    query: NotificationQuery,
  ): Promise<{ data: Notification[]; total: number }>;
  countUnread(userId: string): Promise<number>;
  read(userId: string, id: string): Promise<Notification | null>;
}
export class NotificationAccessDenied extends Error {}

export class Notifications {
  constructor(private readonly repository: NotificationRepository) {}
  async list(userId: string, query: NotificationQuery) {
    const { page, limit } = query;
    const { total, data } = await this.repository.list(userId, query);
    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
  async unread(userId: string) {
    return { unreadCount: await this.repository.countUnread(userId) };
  }
  read(userId: string, id: string) {
    return this.repository.read(userId, id);
  }
}
