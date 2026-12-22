export const REPORT_STATUSES = [
  'pending',
  'in_review',
  'assigned',
  'in_progress',
  'resolved',
  'rejected',
  'closed',
] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];
