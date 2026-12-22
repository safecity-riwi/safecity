import { ApiProperty } from '@nestjs/swagger';
import {
  REPORT_STATUSES,
  type ReportStatus,
} from '../../domain/types/report-status.type.js';
import {
  REPORT_PRIORITIES,
  type ReportPriority,
} from '../../domain/types/report-priority.type.js';

export class ReportResponseDto {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ example: 'SC-2026-A8F32D91' }) trackingCode!: string;
  @ApiProperty() title!: string;
  @ApiProperty() description!: string;
  @ApiProperty({ format: 'uuid' }) categoryId!: string;
  @ApiProperty({ enum: REPORT_STATUSES }) status!: ReportStatus;
  @ApiProperty({ enum: REPORT_PRIORITIES }) priority!: ReportPriority;
  @ApiProperty() latitude!: number;
  @ApiProperty() longitude!: number;
  @ApiProperty({ type: String, nullable: true }) addressReference!:
    string | null;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;
}

class PaginationMetaDto {
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
  @ApiProperty() total!: number;
  @ApiProperty() totalPages!: number;
}

export class PaginatedReportsDto {
  @ApiProperty({ type: [ReportResponseDto] }) data!: ReportResponseDto[];
  @ApiProperty() meta!: PaginationMetaDto;
}
