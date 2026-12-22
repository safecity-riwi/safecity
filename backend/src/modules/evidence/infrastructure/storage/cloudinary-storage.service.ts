import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { randomUUID } from 'node:crypto';
import { v2 as cloudinary, type ConfigOptions } from 'cloudinary';
import type {
  Evidence,
  EvidenceType,
} from '../../domain/models/evidence.model.js';
import type { ImageStorage } from '../../application/ports/image-storage.port.js';
import { EvidenceError } from '../../application/errors/evidence.errors.js';
const failure = () => new EvidenceError(502, 'Image storage unavailable');
@Injectable()
export class CloudinaryStorageService implements ImageStorage {
  private readonly logger = new Logger(CloudinaryStorageService.name);

  constructor(config: ConfigService) {
    cloudinary.config(config.getOrThrow<ConfigOptions>('cloudinary'));
  }
  async upload(reportId: string, type: EvidenceType, image: Buffer) {
    const key =
      'safecity/reports/' + reportId + '/' + type + '/' + randomUUID();
    const result = await new Promise<import('cloudinary').UploadApiResponse>(
      (resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
          {
            resource_type: 'image',
            type: 'authenticated',
            public_id: key,
            overwrite: false,
            timeout: 30000,
          },
          (error, uploaded) => {
            if (
              error ||
              !uploaded ||
              uploaded.existing ||
              uploaded.public_id !== key
            )
              return reject(failure());
            resolve(uploaded);
          },
        );
        stream.on('error', () => reject(failure()));
        stream.end(image);
      },
    ).catch(() => {
      this.logger.warn('Upload not confirmed: ' + key);
      throw failure();
    });
    if (
      result.type !== 'authenticated' ||
      result.format !== 'jpg' ||
      result.bytes !== image.length ||
      !result.secure_url?.startsWith('https://')
    ) {
      await this.delete(key).catch(() =>
        this.logger.error('Evidence cleanup failed: ' + key),
      );
      throw failure();
    }
    return { storageKey: key, fileUrl: result.secure_url };
  }
  async delete(key: string) {
    const response: { result: string } = await cloudinary.uploader.destroy(
      key,
      { type: 'authenticated', resource_type: 'image', invalidate: true },
    );
    if (response.result !== 'ok' && response.result !== 'not found')
      throw failure();
  }
  async download(image: Evidence) {
    try {
      const url = cloudinary.url(image.storageKey, {
        secure: true,
        type: 'authenticated',
        sign_url: true,
        format:
          image.mimeType === 'image/jpeg' ? 'jpg' : image.mimeType.slice(6),
      });
      const response = await fetch(url, {
        signal: AbortSignal.timeout(15000),
        redirect: 'error',
      });
      if (
        !response.ok ||
        response.headers.get('content-type') !== image.mimeType
      )
        throw failure();
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length !== image.fileSizeBytes) throw failure();
      return bytes;
    } catch {
      throw failure();
    }
  }
}
