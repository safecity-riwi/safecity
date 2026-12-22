import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import type { ReportRepository } from '../../../reports/application/ports/report.repository.js';
import type { EvidenceType } from '../../domain/models/evidence.model.js';
import type { EvidenceRepository } from '../ports/evidence.repository.js';
import type {
  ImageProcessor,
  ImageFile,
} from '../ports/image-processor.port.js';
import type { ImageStorage } from '../ports/image-storage.port.js';
import { authorize } from '../evidence-access.js';
import { EvidenceError } from '../errors/evidence.errors.js';
export class EvidenceUseCases {
  constructor(
    private readonly reports: ReportRepository,
    private readonly repo: EvidenceRepository,
    private readonly processor: ImageProcessor,
    private readonly storage: ImageStorage,
  ) {}
  private async check(
    id: string,
    user: AuthenticatedUser,
    type?: EvidenceType,
  ) {
    const found = await this.reports.findById(id);
    if (!found) throw new EvidenceError(404, 'Report not found');
    const assigned =
      user.role === 'operator' && (await this.repo.assigned(id, user.id));
    authorize(user, found.reporterId, found.report.status, assigned, type);
  }
  async list(id: string, user: AuthenticatedUser) {
    await this.check(id, user);
    return this.repo.list(id);
  }
  async download(id: string, user: AuthenticatedUser, imageId: string) {
    const image = (await this.list(id, user)).find((row) => row.id === imageId);
    if (!image) throw new EvidenceError(404, 'Evidence not found');
    return { buffer: await this.storage.download(image), mime: image.mimeType };
  }
  async upload(
    reportId: string,
    user: AuthenticatedUser,
    type: EvidenceType,
    file?: ImageFile,
  ) {
    await this.check(reportId, user, type);
    await this.repo.checkLimit(reportId, type);
    const image = await this.processor.process(file);
    const stored = await this.storage.upload(reportId, type, image.buffer);
    try {
      return await this.repo.saveAuthorized(
        {
          ...stored,
          reportId,
          uploadedById: user.id,
          type,
          mimeType: image.mimetype,
          fileSizeBytes: image.buffer.length,
        },
        user,
      );
    } catch (error) {
      try {
        await this.storage.delete(stored.storageKey);
      } catch {
        console.error('Evidence cleanup failed', stored.storageKey);
      }
      throw error;
    }
  }
}
