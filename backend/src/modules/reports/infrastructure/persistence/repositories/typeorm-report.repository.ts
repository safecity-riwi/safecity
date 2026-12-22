import {
  ReportStatusEvents,
  type ReportStatusChanged,
} from '../../../application/events/report-status.events.js';
import { permitsTransition } from '../../../domain/policies/report-status.policy.js';
import type { ReportStatus } from '../../../domain/types/report-status.type.js';
import { REPORT_CREATED_COMMENT } from '../../../domain/models/report-status-history.model.js';
import { UserEntity } from '../../../../users/infrastructure/persistence/entities/user.entity.js';
import { ReportAssignmentEntity } from '../entities/report-assignment.entity.js';
import type {
  AssignmentRequest,
  ReportAssignment,
} from '../../../domain/models/report-assignment.model.js';
import type { ReportPriority } from '../../../domain/types/report-priority.type.js';
import {
  canChooseOperator,
  matchesAssignment,
} from '../../../domain/policies/report-assignment.policy.js';
import { canSetPriority } from '../../../domain/policies/report-priority.policy.js';
import { randomBytes, randomUUID } from 'node:crypto';
import type { AuthenticatedUser } from '../../../../../common/types/authenticated-user.type.js';
import type { ReportStatusHistory } from '../../../domain/models/report-status-history.model.js';
import { Injectable } from '@nestjs/common';
import {
  DataSource,
  EntityManager,
  In,
  IsNull,
  QueryFailedError,
} from 'typeorm';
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
  AssignmentConflictError,
  StatusConflictError,
  InvalidOperatorError,
  PriorityConflictError,
  ReportAccessDeniedError,
  ReportNotFoundError,
  ReportNotEditableError,
} from '../../../application/errors/report.errors.js';
import { ReportEntity } from '../entities/report.entity.js';
import { ReportStatusHistoryEntity } from '../entities/report-status-history.entity.js';

@Injectable()
export class TypeOrmReportRepository implements ReportRepository {
  constructor(
    private readonly db: DataSource,
    private readonly events: ReportStatusEvents,
  ) {}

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
    const assignments =
      user.role === 'admin' && rows.length
        ? await this.db.manager.find(ReportAssignmentEntity, {
            select: { id: true, reportId: true },
            where: { reportId: In(rows.map((row) => row.id)), isActive: true },
          })
        : [];
    const activeIds = new Map(
      assignments.map((item) => [item.reportId, item.id]),
    );
    return {
      data: rows.map((row) => ({
        activeAssignmentId: activeIds.get(row.id),
        report: this.toDomain(row),
        categoryCode: row.category.code,
      })),
      total,
    };
  }

  private async enabledUser(manager: EntityManager, id: string, role: string) {
    return manager
      .createQueryBuilder(UserEntity, 'u')
      .innerJoin('u.role', 'role')
      .select('u.id')
      .where(
        'u.id = :id AND u.isActive AND role.isActive AND role.code = :role',
        { id, role },
      )
      .setLock('pessimistic_read')
      .getOne();
  }

  private async lockWorkflow(
    manager: EntityManager,
    id: string,
    user: AuthenticatedUser,
  ) {
    const report = await manager.findOne(ReportEntity, {
      where: { id },
      lock: { mode: 'pessimistic_write' },
    });
    if (!report) throw new ReportNotFoundError();
    if (
      (user.role !== 'admin' && user.role !== 'operator') ||
      !(await this.enabledUser(manager, user.id, user.role))
    )
      throw new ReportAccessDeniedError();
    const current = await manager.findOne(ReportAssignmentEntity, {
      where: { reportId: id, isActive: true, unassignedAt: IsNull() },
      lock: { mode: 'pessimistic_write' },
    });
    return { report, current };
  }

  private async recordTransition(
    manager: EntityManager,
    report: ReportEntity,
    actorId: string,
    newStatus: ReportStatus,
    comment: string | null,
  ): Promise<ReportStatusChanged> {
    const historyId = randomUUID();
    const previousStatus = report.currentStatus;
    await manager.update(ReportEntity, report.id, {
      currentStatus: newStatus,
      updatedAt: () => 'clock_timestamp()',
    });
    await manager.insert(ReportStatusHistoryEntity, {
      id: historyId,
      reportId: report.id,
      changedById: actorId,
      previousStatus,
      newStatus,
      comment,
      createdAt: () => 'clock_timestamp()',
    });
    return { historyId, reportId: report.id, previousStatus, newStatus };
  }

  private async requireResolution(manager: EntityManager, id: string) {
    // Evidence persiste estos metadatos solo después de confirmar la subida.
    const rows = await manager.query<{ id: string }[]>(
      `
      SELECT id FROM report_evidences
      WHERE report_id = $1 AND evidence_type = 'resolution'
        AND file_size_bytes > 0 AND btrim(storage_key) <> ''
        AND file_url LIKE 'https://_%'
        AND mime_type IN ('image/jpeg','image/png','image/webp')
      LIMIT 1 FOR SHARE`,
      [id],
    );
    if (!rows.length)
      throw new StatusConflictError(
        'Se requiere evidencia de resolución almacenada',
      );
  }

  private endAssignment(manager: EntityManager, id: string) {
    return manager.update(ReportAssignmentEntity, id, {
      isActive: false,
      unassignedAt: () => 'clock_timestamp()',
    });
  }

  async changeStatus(
    id: string,
    user: AuthenticatedUser,
    status: ReportStatus,
    comment: string | null,
  ) {
    const result = await this.db.transaction(async (manager) => {
      const { report, current } = await this.lockWorkflow(manager, id, user);
      if (!permitsTransition(report.currentStatus, status, 'status'))
        throw new StatusConflictError('Transición de estado no permitida');
      const needsAssignment =
        status === 'in_progress' ||
        status === 'resolved' ||
        status === 'closed';
      if (needsAssignment !== Boolean(current))
        throw new StatusConflictError(
          'La asignación no corresponde al estado del reporte',
        );
      if (
        user.role === 'operator' &&
        (status === 'closed' || (current && current.operatorId !== user.id))
      )
        throw new ReportAccessDeniedError();
      if (status === 'resolved' || status === 'closed')
        await this.requireResolution(manager, id);
      if (status === 'closed' && current)
        await this.endAssignment(manager, current.id);
      const event = await this.recordTransition(
        manager,
        report,
        user.id,
        status,
        comment,
      );
      const updated = await manager.findOneByOrFail(ReportEntity, { id });
      return { event, report: this.toDomain(updated) };
    });
    this.events.publish(result.event);
    return result.report;
  }

  updatePriority(
    id: string,
    user: AuthenticatedUser,
    priority: ReportPriority,
  ) {
    return this.db.transaction(async (manager) => {
      const { report, current } = await this.lockWorkflow(manager, id, user);
      if (!canSetPriority(report.currentStatus))
        throw new PriorityConflictError();
      if (
        user.role === 'operator' &&
        report.currentStatus !== 'in_review' &&
        current?.operatorId !== user.id
      )
        throw new ReportAccessDeniedError();
      if (report.priority === priority) return this.toDomain(report);
      await manager.update(ReportEntity, id, {
        priority,
        updatedAt: () => 'clock_timestamp()',
      });
      return this.toDomain(await manager.findOneByOrFail(ReportEntity, { id }));
    });
  }

  async assign(
    id: string,
    user: AuthenticatedUser,
    input: AssignmentRequest,
  ): Promise<ReportAssignment> {
    try {
      const result = await this.db.transaction(async (manager) => {
        const { report, current } = await this.lockWorkflow(manager, id, user);
        if (!canChooseOperator(user.role, user.id, input))
          throw new ReportAccessDeniedError();
        if (!matchesAssignment(report.currentStatus, current, input))
          throw new AssignmentConflictError();
        if (!(await this.enabledUser(manager, input.operatorId, 'operator')))
          throw new InvalidOperatorError();

        if (current) {
          await this.endAssignment(manager, current.id);
        }
        // NOW() puede ser anterior a la espera por el bloqueo del reporte.
        await manager.insert(ReportAssignmentEntity, {
          reportId: id,
          operatorId: input.operatorId,
          assignedById: user.id,
          notes: input.notes ?? null,
          assignedAt: () => 'clock_timestamp()',
          isActive: true,
        });
        let event: ReportStatusChanged | undefined;
        if (current)
          await manager.update(ReportEntity, id, {
            updatedAt: () => 'clock_timestamp()',
          });
        else
          event = await this.recordTransition(
            manager,
            report,
            user.id,
            'assigned',
            'Funcionario asignado al reporte',
          );
        const assignment = await manager.findOneByOrFail(
          ReportAssignmentEntity,
          { reportId: id, isActive: true },
        );
        const { reportId, operatorId, isActive, assignedAt } = assignment;
        return {
          event,
          data: {
            id: assignment.id,
            reportId,
            operatorId,
            isActive,
            assignedAt,
          },
        };
      });
      if (result.event) this.events.publish(result.event);
      return result.data;
    } catch (error) {
      if (error instanceof QueryFailedError) {
        const driver = error.driverError as {
          code?: string;
          constraint?: string;
        };
        if (
          driver.code === '23505' &&
          driver.constraint === 'uq_report_assignments_active_report'
        )
          throw new AssignmentConflictError();
      }
      throw error;
    }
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
