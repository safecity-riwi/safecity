import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import sharp from 'sharp';
import type {
  ImageProcessor,
  ImageFile,
} from '../../application/ports/image-processor.port.js';
import { EvidenceError } from '../../application/errors/evidence.errors.js';
@Injectable()
export class SharpImageProcessor implements ImageProcessor {
  constructor(private readonly config: ConfigService) {}
  async process(file?: ImageFile) {
    const invalid = new EvidenceError(
      400,
      'A valid, single-frame JPEG, PNG or WebP image is required',
    );
    const large = new EvidenceError(413, 'Image too large');
    const max = this.config.getOrThrow<number>('evidence.maxBytes');
    if (!file?.buffer.length) throw invalid;
    if (file.buffer.length > max) throw large;
    try {
      const image = sharp(file.buffer, {
        limitInputPixels: 25000000,
        failOn: 'warning',
      });
      const meta = await image.metadata();
      if (
        !['jpeg', 'png', 'webp'].includes(meta.format) ||
        file.mimetype !== 'image/' + meta.format ||
        meta.width > 10000 ||
        meta.height > 10000 ||
        (meta.pages ?? 1) > 1
      )
        throw invalid;
      // Some PNG decoders expose only the first frame of APNG.
      if (meta.format === 'png') {
        for (
          let i = 8;
          i + 8 <= file.buffer.length;
          i += 12 + file.buffer.readUInt32BE(i)
        ) {
          if (file.buffer.toString('latin1', i + 4, i + 8) === 'acTL')
            throw invalid;
        }
      }
      const buffer = await image
        .rotate()
        .resize(2048, 2048, { fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#fff' })
        .jpeg({ quality: 88 })
        .toBuffer();
      if (buffer.length > max) throw large;
      return { buffer, mimetype: 'image/jpeg' };
    } catch (error) {
      if (error === large) throw large;
      throw invalid;
    }
  }
}
