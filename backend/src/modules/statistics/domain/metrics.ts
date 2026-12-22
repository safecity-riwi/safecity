import type { ReportStatus } from '../../reports/domain/types/report-status.type.js';

export const UNCLASSIFIED = 'Sin clasificar';
export interface StatusTotal {
  status: ReportStatus;
  total: number;
}
export interface CategoryTotal {
  categoryId: string;
  categoryName: string;
  total: number;
}

export function summarize(rows: StatusTotal[]) {
  const totals = {
    totalReports: 0,
    pendingReports: 0,
    activeReports: 0,
    resolvedReports: 0,
    rejectedReports: 0,
  };
  for (const { status, total } of rows) {
    totals.totalReports += total;
    switch (status) {
      case 'pending':
        totals.pendingReports += total;
        break;
      case 'in_review':
      case 'assigned':
      case 'in_progress':
        totals.activeReports += total;
        break;
      case 'resolved':
      case 'closed':
        totals.resolvedReports += total;
        break;
      case 'rejected':
        totals.rejectedReports += total;
        break;
    }
  }
  return totals;
}
