import { REPORT_CREATED_COMMENT } from '../../../domain/models/report-status-history.model.js';
import { randomBytes } from 'node:crypto';
import type { AuthenticatedUser } from '../../../../../common/types/authenticated-user.type.js';
import type { ReportStatusHistory } from '../../../domain/models/report-status-history.model.js';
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
  AdminReportQuery,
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
            comment: REPORT_CREATED_COMMENT,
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

  private visibleReports(user: AuthenticatedUser) {
    const query = this.db
      .getRepository(ReportEntity)
      .createQueryBuilder('report');
    if (user.role === 'citizen')
      query.andWhere('report.reporterId = :owner', { owner: user.id });
    if (user.role === 'operator') {
      // EXISTS evita multiplicar reportes por las asignaciones históricas.
      query.andWhere(
        `(report.currentStatus IN (:...openStatuses) OR EXISTS (
        SELECT 1 FROM report_assignments a
        WHERE a.report_id = report.id AND a.operator_id = :operator
          AND a.is_active AND a.unassigned_at IS NULL
      ))`,
        { openStatuses: ['pending', 'in_review'], operator: user.id },
      );
    }
    return query;
  }

  async findForManagement(user: AuthenticatedUser, filters: AdminReportQuery) {
    const { page, limit, status, priority, categoryId, fromDate, toDate } =
      filters;
    const query = this.visibleReports(user)
      .innerJoin('report.category', 'category')
      .addSelect(['category.id', 'category.code']);
    if (status) query.andWhere('report.currentStatus = :status', { status });
    if (priority) query.andWhere('report.priority = :priority', { priority });
    if (categoryId)
      query.andWhere('report.categoryId = :categoryId', { categoryId });
    if (fromDate) query.andWhere('report.createdAt >= :fromDate', { fromDate });
    if (toDate) query.andWhere('report.createdAt <= :toDate', { toDate });
    const [rows, total] = await query
      .orderBy('report.createdAt', 'DESC')
      .addOrderBy('report.id', 'DESC')
      .offset((page - 1) * limit)
      .limit(limit)
      .getManyAndCount();
    return {
      data: rows.map((row) => ({
        report: this.toDomain(row),
        categoryCode: row.category.code,
      })),
      total,
    };
  }

  async findVisibleHistory(id: string, user: AuthenticatedUser) {
    const rows = await this.visibleReports(user)
      .andWhere('report.id = :id', { id })
      .leftJoin(
        ReportStatusHistoryEntity,
        'history',
        'history.reportId = report.id',
      )
      .select('history.previousStatus', 'previousStatus')
      .addSelect('history.newStatus', 'newStatus')
      .addSelect('history.comment', 'comment')
      .addSelect('history.createdAt', 'createdAt')
      .orderBy('history.createdAt', 'ASC')
      .addOrderBy('history.id', 'ASC')
      .getRawMany<ReportStatusHistory | { newStatus: null }>();
    if (!rows.length) return null;
    // LEFT JOIN conserva un reporte visible aunque aún no tenga movimientos.
    return rows.filter((row) => row.newStatus !== null);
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
