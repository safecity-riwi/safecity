import type { ReportStatus } from '../../reports/domain/types/report-status.type.js';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type.js';
import type { EvidenceType } from '../domain/models/evidence.model.js';
import { EvidenceError } from './errors/evidence.errors.js';
export function authorize(
  user: AuthenticatedUser,
  owner: string,
  status: ReportStatus,
  assigned: boolean,
  type?: EvidenceType,
) {
  const citizen = user.role === 'citizen' && owner === user.id;
  const operator = user.role === 'operator' && assigned;
  const canResolve = operator || user.role === 'admin';
  if (type === undefined && (citizen || canResolve)) return;
  if (
    !(citizen && type === 'initial') &&
    !(canResolve && type === 'resolution')
  )
    throw new EvidenceError(403, 'Evidence access denied');
  if (status !== (citizen ? 'pending' : 'in_progress'))
    throw new EvidenceError(409, 'Report status does not allow this upload');
}
