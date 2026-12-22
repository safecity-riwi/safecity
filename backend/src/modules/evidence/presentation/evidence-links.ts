import { Injectable, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Evidence } from '../domain/models/evidence.model.js';
@Injectable()
export class EvidenceLinks {
  constructor(private readonly config: ConfigService) {}
  private sign(reportId: string, id: string, userId: string, expires: string) {
    return createHmac('sha256', this.config.getOrThrow<string>('jwt.secret'))
      .update(['evidence', reportId, id, userId, expires].join(':'))
      .digest('hex');
  }
  generateAccessUrl({ reportId, id }: Evidence, userId: string) {
    const expires = String(Date.now() + 300000);
    const signature = this.sign(reportId, id, userId, expires);
    const origin = this.config.getOrThrow<string>('evidence.origin');
    const prefix = this.config.getOrThrow<string>('app.prefix');
    return `${origin}/${prefix}/reports/${reportId}/evidence/${id}/file?expires=${expires}&signature=${signature}`;
  }
  verify(
    reportId: string,
    id: string,
    userId: string,
    expires: string,
    signature: string,
  ) {
    if (
      typeof expires !== 'string' ||
      !/^\d{13}$/.test(expires) ||
      Number(expires) <= Date.now() ||
      typeof signature !== 'string' ||
      !/^\w{64}$/.test(signature) ||
      !timingSafeEqual(
        Buffer.from(signature),
        Buffer.from(this.sign(reportId, id, userId, expires)),
      )
    )
      throw new ForbiddenException('Invalid or expired evidence link');
  }
}
