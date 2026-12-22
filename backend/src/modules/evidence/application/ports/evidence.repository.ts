import type {
  Evidence,
  EvidenceType,
} from '../../domain/models/evidence.model.js';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
export const EVIDENCE_REPOSITORY = Symbol('EVIDENCE_REPOSITORY');
export interface EvidenceRepository {
  assigned(reportId: string, userId: string): Promise<boolean>;
  checkLimit(reportId: string, type: EvidenceType): Promise<void>;
  saveAuthorized(
    data: Omit<Evidence, 'id' | 'createdAt'>,
    user: AuthenticatedUser,
  ): Promise<Evidence>;
  list(reportId: string): Promise<Evidence[]>;
}
