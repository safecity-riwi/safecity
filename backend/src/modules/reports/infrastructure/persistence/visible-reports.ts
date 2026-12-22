import type { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import { ReportEntity } from './entities/report.entity.js';

export function visibleReports(db: DataSource, user: AuthenticatedUser) {
  const query = db.getRepository(ReportEntity).createQueryBuilder('report');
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
