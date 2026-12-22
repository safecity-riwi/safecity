import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import type { ReportStatus } from '../../domain/types/report-status.type.js';
import {
  ReportAccessDeniedError,
  MissingRejectionReasonError,
} from '../errors/report.errors.js';
import type { ReportRepository } from '../ports/report.repository.js';

export class ChangeReportStatusUseCase {
  constructor(private readonly reports: ReportRepository) {}
  execute(
    id: string,
    user: AuthenticatedUser,
    status: ReportStatus,
    comment?: string,
  ) {
    if (
      user.role === 'citizen' ||
      (status === 'closed' && user.role !== 'admin')
    )
      throw new ReportAccessDeniedError();
    const message = comment?.trim() || null;
    if (status === 'rejected' && !message)
      throw new MissingRejectionReasonError();
    return this.reports.changeStatus(id, user, status, message);
  }
}
