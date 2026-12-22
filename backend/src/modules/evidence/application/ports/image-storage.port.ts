import type {
  Evidence,
  EvidenceType,
} from '../../domain/models/evidence.model.js';
export const IMAGE_STORAGE = Symbol('IMAGE_STORAGE');
export interface ImageStorage {
  upload(
    reportId: string,
    type: EvidenceType,
    image: Buffer,
  ): Promise<Pick<Evidence, 'fileUrl' | 'storageKey'>>;
  delete(key: string): Promise<void>;
  download(image: Evidence): Promise<Buffer>;
}
