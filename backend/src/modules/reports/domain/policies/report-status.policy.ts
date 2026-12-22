import type { ReportStatus } from '../types/report-status.type.js';

const transitions: Record<ReportStatus, readonly ReportStatus[]> = {
  pending: ['in_review'],
  in_review: ['assigned', 'rejected'],
  assigned: ['in_progress'],
  in_progress: ['resolved'],
  resolved: ['closed'],
  rejected: [],
  closed: [],
};

export function permitsTransition(
  from: ReportStatus,
  to: ReportStatus,
  via: 'status' | 'assignment',
) {
  if ((to === 'assigned') !== (via === 'assignment')) return false;
  return transitions[from].includes(to);
}

export function hasPublicComment(status: ReportStatus) {
  return status === 'rejected' || status === 'resolved';
}
