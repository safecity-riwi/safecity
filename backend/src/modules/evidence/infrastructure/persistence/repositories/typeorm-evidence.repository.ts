import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DataSource, type EntityManager } from 'typeorm';
import { EvidenceEntity } from '../entities/evidence.entity.js';
import { ReportEntity } from '../../../../reports/infrastructure/persistence/entities/report.entity.js';
import { UserEntity } from '../../../../users/infrastructure/persistence/entities/user.entity.js';
import type {
  Evidence,
  EvidenceType,
} from '../../../domain/models/evidence.model.js';
import type { AuthenticatedUser } from '../../../../../common/types/authenticated-user.type.js';
import type { EvidenceRepository } from '../../../application/ports/evidence.repository.js';
import { authorize } from '../../../application/evidence-access.js';
import { EvidenceError } from '../../../application/errors/evidence.errors.js';
@Injectable()
export class TypeOrmEvidenceRepository implements EvidenceRepository {
  constructor(
    private readonly db: DataSource,
    private readonly config: ConfigService,
  ) {}
  list(reportId: string) {
    return this.db.manager.find(EvidenceEntity, {
      where: { reportId },
      order: { createdAt: 'ASC', id: 'ASC' },
    });
  }
  async assigned(
    reportId: string,
    userId: string,
    transaction?: EntityManager,
  ) {
    const rows = await (transaction ?? this.db.manager).query<{ id: string }[]>(
      'SELECT id FROM report_assignments WHERE report_id=$1 AND operator_id=$2 AND is_active AND unassigned_at IS NULL' +
        (transaction ? ' FOR SHARE' : ''),
      [reportId, userId],
    );
    return rows.length > 0;
  }
  async checkLimit(
    reportId: string,
    type: EvidenceType,
    manager = this.db.manager,
  ) {
    const count = await manager.countBy(EvidenceEntity, { reportId, type });
    if (count >= this.config.getOrThrow<number>('evidence.maxPerType'))
      throw new EvidenceError(409, 'Evidence limit reached');
  }
  saveAuthorized(
    data: Omit<Evidence, 'id' | 'createdAt'>,
    user: AuthenticatedUser,
  ) {
    return this.db.transaction('READ COMMITTED', async (manager) => {
      // Serialize uploads to this report before counting its photos.
      const report = await manager.findOne(ReportEntity, {
        where: { id: data.reportId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!report) throw new EvidenceError(404, 'Report not found');
      const active = await manager
        .createQueryBuilder(UserEntity, 'u')
        .innerJoin('u.role', 'r')
        .where(
          'u.id = :id AND u.isActive = true AND r.isActive = true AND r.code = :role',
          { id: user.id, role: user.role },
        )
        .setLock('pessimistic_read')
        .getOne();
      if (!active) throw new EvidenceError(403, 'Evidence access denied');
      const assigned =
        user.role === 'operator' &&
        (await this.assigned(report.id, user.id, manager));
      authorize(
        user,
        report.reporterId,
        report.currentStatus,
        assigned,
        data.type,
      );
      await this.checkLimit(report.id, data.type, manager);
      return manager.save(EvidenceEntity, data);
    });
  }
}
