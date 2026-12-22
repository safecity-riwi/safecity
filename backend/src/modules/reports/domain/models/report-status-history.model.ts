import type { ReportStatus } from '../types/report-status.type.js';

export const REPORT_CREATED_COMMENT = 'Reporte creado por el ciudadano';

export interface ReportStatusHistory {
  previousStatus: ReportStatus | null;
  newStatus: ReportStatus;
  comment: string | null;
  createdAt: Date;
}
