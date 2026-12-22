import { Module } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import {
  Notifications,
  NOTIFICATIONS,
  type NotificationRepository,
} from './application/notifications.js';
import { TypeOrmNotificationRepository } from './infrastructure/typeorm-notification.repository.js';
import { NotificationEntity } from './infrastructure/notification.entity.js';
import { NotificationsController } from './presentation/notifications.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationEntity])],
  controllers: [NotificationsController],
  providers: [
    { provide: NOTIFICATIONS, useClass: TypeOrmNotificationRepository },
    {
      provide: Notifications,
      inject: [NOTIFICATIONS],
      useFactory: (repo: NotificationRepository) => new Notifications(repo),
    },
  ],
})
export class NotificationsModule {}
