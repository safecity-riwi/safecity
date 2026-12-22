import type { ReportStatus } from '../types/report-status.type.js';
import type { ReportPriority } from '../types/report-priority.type.js';

export interface ReportDetails {
  title: string;
  description: string;
  categoryId: string;
  latitude: number;
  longitude: number;
  addressReference?: string;
}

export interface Report extends Omit<ReportDetails, 'addressReference'> {
  id: string;
  trackingCode: string;
  addressReference: string | null;
  status: ReportStatus;
  priority: ReportPriority;
  createdAt: Date;
  updatedAt: Date;
}
