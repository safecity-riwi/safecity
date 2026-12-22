import { permitsTransition } from './report-status.policy.js';
import type { ReportStatus } from '../types/report-status.type.js';
import type {
  AssignmentRequest,
  ReportAssignment,
} from '../models/report-assignment.model.js';
import type { RoleCode } from '../../../../common/types/role.type.js';

export function canChooseOperator(
  role: RoleCode,
  userId: string,
  input: AssignmentRequest,
) {
  return (
    role === 'admin' ||
    (role === 'operator' &&
      !input.expectedAssignmentId &&
      input.operatorId === userId)
  );
}

export function matchesAssignment(
  status: ReportStatus,
  current: ReportAssignment | null,
  input: AssignmentRequest,
) {
  if (!input.expectedAssignmentId)
    return permitsTransition(status, 'assigned', 'assignment') && !current;
  return (
    (status === 'assigned' || status === 'in_progress') &&
    current?.id === input.expectedAssignmentId &&
    current.operatorId !== input.operatorId
  );
}
