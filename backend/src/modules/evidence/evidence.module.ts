import { Module } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ReportsModule } from '../reports/reports.module.js';
import {
  REPORT_REPOSITORY,
  type ReportRepository,
} from '../reports/application/ports/report.repository.js';
import { EvidenceController } from './presentation/controllers/evidence.controller.js';
import { EvidenceLinks } from './presentation/evidence-links.js';
import { EvidenceUseCases } from './application/use-cases/evidence.use-cases.js';
import {
  EVIDENCE_REPOSITORY,
  type EvidenceRepository,
} from './application/ports/evidence.repository.js';
import {
  IMAGE_PROCESSOR,
  type ImageProcessor,
} from './application/ports/image-processor.port.js';
import {
  IMAGE_STORAGE,
  type ImageStorage,
} from './application/ports/image-storage.port.js';
import { EvidenceEntity } from './infrastructure/persistence/entities/evidence.entity.js';
import { TypeOrmEvidenceRepository } from './infrastructure/persistence/repositories/typeorm-evidence.repository.js';
import { SharpImageProcessor } from './infrastructure/processing/sharp-image-processor.service.js';
import { CloudinaryStorageService } from './infrastructure/storage/cloudinary-storage.service.js';
@Module({
  imports: [
    ReportsModule,
    TypeOrmModule.forFeature([EvidenceEntity]),
    MulterModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        storage: memoryStorage(),
        limits: {
          files: 1,
          fields: 1,
          fieldSize: 32,
          fileSize: config.getOrThrow<number>('evidence.maxBytes'),
        },
      }),
    }),
  ],
  controllers: [EvidenceController],
  providers: [
    EvidenceLinks,
    { provide: EVIDENCE_REPOSITORY, useClass: TypeOrmEvidenceRepository },
    { provide: IMAGE_PROCESSOR, useClass: SharpImageProcessor },
    { provide: IMAGE_STORAGE, useClass: CloudinaryStorageService },
    {
      provide: EvidenceUseCases,
      inject: [
        REPORT_REPOSITORY,
        EVIDENCE_REPOSITORY,
        IMAGE_PROCESSOR,
        IMAGE_STORAGE,
      ],
      useFactory: (
        reports: ReportRepository,
        repo: EvidenceRepository,
        processor: ImageProcessor,
        storage: ImageStorage,
      ) => new EvidenceUseCases(reports, repo, processor, storage),
    },
  ],
})
export class EvidenceModule {}
