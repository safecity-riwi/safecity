import { REPORT_CREATED_COMMENT } from '../../domain/models/report-status-history.model.js';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import {
  ReportAccessDeniedError,
  ReportNotFoundError,
} from '../errors/report.errors.js';
import type { ReportRepository } from '../ports/report.repository.js';

export class GetReportHistoryUseCase {
  constructor(private readonly reports: ReportRepository) {}
  async execute(id: string, user: AuthenticatedUser) {
    const history = await this.reports.findVisibleHistory(id, user);
    if (!history) {
      if (!(await this.reports.findById(id))) throw new ReportNotFoundError();
      throw new ReportAccessDeniedError();
    }
    // El historial aún no distingue comentarios públicos de notas internas.
    return history.map((entry) => ({
      ...entry,
      comment:
        user.role === 'citizen' && entry.comment !== REPORT_CREATED_COMMENT
          ? null
          : entry.comment,
    }));
  }
}
