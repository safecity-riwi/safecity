import { Module } from '@nestjs/common';
import { ListReportsUseCase } from './application/use-cases/list-reports.use-case.js';
import { GetReportHistoryUseCase } from './application/use-cases/get-report-history.use-case.js';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportEntity } from './infrastructure/persistence/entities/report.entity.js';
import { ReportStatusHistoryEntity } from './infrastructure/persistence/entities/report-status-history.entity.js';
import { TypeOrmReportRepository } from './infrastructure/persistence/repositories/typeorm-report.repository.js';
import {
  REPORT_REPOSITORY,
  type ReportRepository,
} from './application/ports/report.repository.js';
import { CreateReportUseCase } from './application/use-cases/create-report.use-case.js';
import { GetReportUseCase } from './application/use-cases/get-report.use-case.js';
import { ListMyReportsUseCase } from './application/use-cases/list-my-reports.use-case.js';
import { UpdateReportUseCase } from './application/use-cases/update-report.use-case.js';
import { ReportsController } from './presentation/controllers/reports.controller.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([ReportEntity, ReportStatusHistoryEntity]),
  ],
  controllers: [ReportsController],
  exports: [REPORT_REPOSITORY],
  providers: [
    { provide: REPORT_REPOSITORY, useClass: TypeOrmReportRepository },
    {
      provide: ListReportsUseCase,
      useFactory: (reports: ReportRepository) =>
        new ListReportsUseCase(reports),
      inject: [REPORT_REPOSITORY],
    },
    {
      provide: GetReportHistoryUseCase,
      useFactory: (reports: ReportRepository) =>
        new GetReportHistoryUseCase(reports),
      inject: [REPORT_REPOSITORY],
    },
    {
      provide: CreateReportUseCase,
      useFactory: (reports: ReportRepository) =>
        new CreateReportUseCase(reports),
      inject: [REPORT_REPOSITORY],
    },
    {
      provide: GetReportUseCase,
      useFactory: (reports: ReportRepository) => new GetReportUseCase(reports),
      inject: [REPORT_REPOSITORY],
    },
    {
      provide: ListMyReportsUseCase,
      useFactory: (reports: ReportRepository) =>
        new ListMyReportsUseCase(reports),
      inject: [REPORT_REPOSITORY],
    },
    {
      provide: UpdateReportUseCase,
      useFactory: (reports: ReportRepository) =>
        new UpdateReportUseCase(reports),
      inject: [REPORT_REPOSITORY],
    },
  ],
})
export class ReportsModule {}
