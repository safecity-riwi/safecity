import type {
  AssignmentRequest,
  ReportAssignment,
} from '../../domain/models/report-assignment.model.js';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import type { ReportPriority } from '../../domain/types/report-priority.type.js';
import type { ReportStatusHistory } from '../../domain/models/report-status-history.model.js';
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

export interface AdminReportQuery extends ReportQuery {
  priority?: ReportPriority;
  fromDate?: string;
  toDate?: string;
}

export interface ReportRepository {
  changeStatus(
    id: string,
    user: AuthenticatedUser,
    status: ReportStatus,
    comment: string | null,
  ): Promise<Report>;
  assign(
    id: string,
    user: AuthenticatedUser,
    input: AssignmentRequest,
  ): Promise<ReportAssignment>;
  updatePriority(
    id: string,
    user: AuthenticatedUser,
    priority: ReportPriority,
  ): Promise<Report>;
  findForManagement(
    user: AuthenticatedUser,
    query: AdminReportQuery,
  ): Promise<{
    data: {
      report: Report;
      categoryCode: string;
      activeAssignmentId?: string;
    }[];
    total: number;
  }>;
  findVisibleHistory(
    id: string,
    user: AuthenticatedUser,
  ): Promise<ReportStatusHistory[] | null>;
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
