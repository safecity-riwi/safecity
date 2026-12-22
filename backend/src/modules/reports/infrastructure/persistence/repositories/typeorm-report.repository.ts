import { randomBytes } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { DataSource, EntityManager, IsNull, QueryFailedError } from 'typeorm';
import { CategoryEntity } from '../../../../categories/infrastructure/persistence/entities/category.entity.js';
import type {
  Report,
  ReportDetails,
} from '../../../domain/models/report.model.js';
import type {
  ReportRepository,
  ReportQuery,
} from '../../../application/ports/report.repository.js';
import {
  InvalidCategoryError,
  ReportNotEditableError,
} from '../../../application/errors/report.errors.js';
import { ReportEntity } from '../entities/report.entity.js';
import { ReportStatusHistoryEntity } from '../entities/report-status-history.entity.js';

@Injectable()
export class TypeOrmReportRepository implements ReportRepository {
  constructor(private readonly db: DataSource) {}

  async create(reporterId: string, details: ReportDetails): Promise<Report> {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      const trackingCode =
        'SC-' +
        new Date().getUTCFullYear() +
        '-' +
        randomBytes(4).toString('hex').toUpperCase();
      try {
        return await this.db.transaction(async (manager) => {
          await this.requireActiveCategory(manager, details.categoryId);
          const reports = manager.getRepository(ReportEntity);
          const history = manager.getRepository(ReportStatusHistoryEntity);
          const row = reports.create({
            ...details,
            reporterId,
            trackingCode,
            currentStatus: 'pending',
            priority: 'medium',
          });
          await reports.save(row);
          await history.insert({
            reportId: row.id,
            changedById: reporterId,
            previousStatus: null,
            newStatus: row.currentStatus,
            comment: 'Reporte creado por el ciudadano',
          });
          return this.toDomain(await reports.findOneByOrFail({ id: row.id }));
        });
      } catch (error) {
        if (!this.isTrackingCollision(error)) throw error;
      }
    }
    throw new Error('No se pudo generar el código de seguimiento');
  }

  private isTrackingCollision(error: unknown): boolean {
    if (!(error instanceof QueryFailedError)) return false;
    const driver = error.driverError as { code?: string; constraint?: string };
    return (
      driver.code === '23505' &&
      driver.constraint === 'uq_reports_tracking_code'
    );
  }

  private async requireActiveCategory(manager: EntityManager, id: string) {
    const category = await manager.getRepository(CategoryEntity).findOne({
      where: { id, isActive: true },
      lock: { mode: 'pessimistic_read' },
    });
    if (!category) throw new InvalidCategoryError();
  }

  async findById(id: string) {
    const row = await this.db.getRepository(ReportEntity).findOneBy({ id });
    return row
      ? { reporterId: row.reporterId, report: this.toDomain(row) }
      : null;
  }

  async findByReporterId(
    reporterId: string,
    { page, limit, status, categoryId }: ReportQuery,
  ) {
    const [rows, total] = await this.db
      .getRepository(ReportEntity)
      .findAndCount({
        where: {
          reporterId,
          ...(status ? { currentStatus: status } : {}),
          ...(categoryId ? { categoryId } : {}),
        },
        order: { createdAt: 'DESC', id: 'DESC' },
        skip: (page - 1) * limit,
        take: limit,
      });
    return { data: rows.map((row) => this.toDomain(row)), total };
  }

  updateOwnedPendingReport(
    id: string,
    reporterId: string,
    changes: Partial<ReportDetails>,
  ) {
    return this.db.transaction(async (manager) => {
      if (changes.categoryId)
        await this.requireActiveCategory(manager, changes.categoryId);
      const reports = manager.getRepository(ReportEntity);
      const result = await reports.update(
        { id, reporterId, currentStatus: 'pending', deletedAt: IsNull() },
        changes,
      );
      if (!result.affected) throw new ReportNotEditableError();
      return this.toDomain(await reports.findOneByOrFail({ id }));
    });
  }

  private toDomain(row: ReportEntity): Report {
    return {
      id: row.id,
      trackingCode: row.trackingCode,
      title: row.title,
      description: row.description,
      categoryId: row.categoryId,
      status: row.currentStatus,
      priority: row.priority,
      latitude: Number(row.latitude),
      longitude: Number(row.longitude),
      addressReference: row.addressReference ?? null,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
    };
  }
}
