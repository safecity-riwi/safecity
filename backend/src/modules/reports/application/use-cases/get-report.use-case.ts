import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import type { ReportRepository } from '../ports/report.repository.js';
import {
  ReportAccessDeniedError,
  ReportNotFoundError,
} from '../errors/report.errors.js';

export class GetReportUseCase {
  constructor(private readonly reports: ReportRepository) {}
  async execute(id: string, user: AuthenticatedUser) {
    const result = await this.reports.findById(id);
    if (!result) throw new ReportNotFoundError();
    if (user.role === 'citizen' && result.reporterId !== user.id)
      throw new ReportAccessDeniedError();
    return result.report;
  }
}
