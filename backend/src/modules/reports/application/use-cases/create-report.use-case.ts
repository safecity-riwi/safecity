import type { ReportDetails } from '../../domain/models/report.model.js';
import type { ReportRepository } from '../ports/report.repository.js';

export class CreateReportUseCase {
  constructor(private readonly reports: ReportRepository) {}
  execute(reporterId: string, details: ReportDetails) {
    return this.reports.create(reporterId, details);
  }
}
