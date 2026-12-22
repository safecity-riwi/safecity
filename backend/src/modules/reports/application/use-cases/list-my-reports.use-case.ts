import type {
  ReportRepository,
  ReportQuery,
} from '../ports/report.repository.js';

export class ListMyReportsUseCase {
  constructor(private readonly reports: ReportRepository) {}
  async execute(reporterId: string, query: ReportQuery) {
    const { page, limit } = query;
    const { data, total } = await this.reports.findByReporterId(
      reporterId,
      query,
    );
    return {
      data,
      meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  }
}
