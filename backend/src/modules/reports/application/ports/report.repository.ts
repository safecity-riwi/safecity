import type {
  Report,
  ReportDetails,
} from '../../domain/models/report.model.js';
import type { ReportStatus } from '../../domain/types/report-status.type.js';

export const REPORT_REPOSITORY = Symbol('REPORT_REPOSITORY');

export interface ReportQuery {
  page: number;
  limit: number;
  status?: ReportStatus;
  categoryId?: string;
}

export interface ReportRepository {
  create(reporterId: string, details: ReportDetails): Promise<Report>;
  findById(id: string): Promise<{ reporterId: string; report: Report } | null>;
  findByReporterId(
    reporterId: string,
    query: ReportQuery,
  ): Promise<{ data: Report[]; total: number }>;
  updateOwnedPendingReport(
    id: string,
    reporterId: string,
    changes: Partial<ReportDetails>,
  ): Promise<Report>;
}
