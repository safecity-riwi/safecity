import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import type { ReportPriority } from '../../domain/types/report-priority.type.js';
import { ReportAccessDeniedError } from '../errors/report.errors.js';
import type { ReportRepository } from '../ports/report.repository.js';

export class UpdateReportPriorityUseCase {
  constructor(private readonly reports: ReportRepository) {}
  execute(id: string, user: AuthenticatedUser, priority: ReportPriority) {
    if (user.role !== 'admin' && user.role !== 'operator')
      throw new ReportAccessDeniedError();
    return this.reports.updatePriority(id, user, priority);
  }
}
