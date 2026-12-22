import type { ReportDetails } from '../../domain/models/report.model.js';
import type { ReportRepository } from '../ports/report.repository.js';
import {
  EmptyReportUpdateError,
  ReportAccessDeniedError,
  ReportNotEditableError,
  ReportNotFoundError,
} from '../errors/report.errors.js';

export class UpdateReportUseCase {
  constructor(private readonly reports: ReportRepository) {}
  async execute(
    id: string,
    reporterId: string,
    changes: Partial<ReportDetails>,
  ) {
    if (!Object.values(changes).some((value) => value !== undefined))
      throw new EmptyReportUpdateError();
    const result = await this.reports.findById(id);
    if (!result) throw new ReportNotFoundError();
    if (result.reporterId !== reporterId) throw new ReportAccessDeniedError();
    if (result.report.status !== 'pending') throw new ReportNotEditableError();
    return this.reports.updateOwnedPendingReport(id, reporterId, changes);
  }
}
