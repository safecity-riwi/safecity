import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import configuration from './config/configuration.js';
import { validateEnv } from './config/validators/env.validator.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { ReportsModule } from './modules/reports/reports.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { EvidenceModule } from './modules/evidence/evidence.module.js';
import { NotificationsModule } from './modules/notifications/notifications.module.js';
import { StatisticsModule } from './modules/statistics/statistics.module.js';
import { DatabaseModule } from './infrastructure/database/database.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      envFilePath: ['.env', '../.env'],
      load: [configuration],
      validate: validateEnv,
    }),
    AuthModule,
    UsersModule,
    ReportsModule,
    CategoriesModule,
    EvidenceModule,
    NotificationsModule,
    StatisticsModule,
    DatabaseModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
