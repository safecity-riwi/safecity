import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import {
  EVIDENCE_TYPES,
  type EvidenceType,
} from '../../domain/models/evidence.model.js';
export class UploadEvidenceDto {
  @IsIn(EVIDENCE_TYPES) type!: EvidenceType;
}
export class EvidenceResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) reportId!: string;
  @ApiProperty({
    format: 'uri',
    description: 'Requires Bearer token. Valid for five minutes.',
  })
  fileUrl!: string;
  @ApiProperty({ enum: [...EVIDENCE_TYPES] }) type!: EvidenceType;
  @ApiProperty() mimeType!: string;
  @ApiProperty() fileSizeBytes!: number;
  @ApiProperty() createdAt!: Date;
}
