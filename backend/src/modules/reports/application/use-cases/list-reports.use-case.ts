import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import { suggestPriority } from '../../domain/policies/report-priority.policy.js';
import {
  ReportAccessDeniedError,
  InvalidReportDateRangeError,
} from '../errors/report.errors.js';
import type {
  AdminReportQuery,
  ReportRepository,
} from '../ports/report.repository.js';

export class ListReportsUseCase {
  constructor(private readonly reports: ReportRepository) {}
  async execute(user: AuthenticatedUser, query: AdminReportQuery) {
    if (user.role !== 'admin' && user.role !== 'operator')
      throw new ReportAccessDeniedError();
    const { page, limit, fromDate, toDate } = query;
    if (fromDate && toDate && Date.parse(fromDate) > Date.parse(toDate))
      throw new InvalidReportDateRangeError();
    const { data, total } = await this.reports.findForManagement(user, query);
    return {
      data: data.map(({ report, categoryCode, activeAssignmentId }) => ({
        ...report,
        ...(activeAssignmentId && user.role === 'admin'
          ? { activeAssignmentId }
          : {}),
        ...suggestPriority(categoryCode, report.priority),
      })),
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
