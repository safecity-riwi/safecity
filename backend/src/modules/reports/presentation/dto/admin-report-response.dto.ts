import { ApiProperty, ApiPropertyOptional, OmitType } from '@nestjs/swagger';
import {
  REPORT_PRIORITIES,
  type ReportPriority,
} from '../../domain/types/report-priority.type.js';
import {
  REPORT_STATUSES,
  type ReportStatus,
} from '../../domain/types/report-status.type.js';
import {
  PaginatedReportsDto,
  ReportResponseDto,
} from './report-response.dto.js';

export class AdminReportResponseDto extends ReportResponseDto {
  @ApiPropertyOptional({
    format: 'uuid',
    description: 'Solo para administradores cuando hay una asignación activa.',
  })
  activeAssignmentId?: string;
  @ApiProperty({ example: 'Hueco en la carrera 43 con calle 72, Barranquilla' })
  declare title: string;
  @ApiProperty({ enum: [...REPORT_PRIORITIES], example: 'high' })
  suggestedPriority!: ReportPriority;
  @ApiProperty({
    example: 'Obras Públicas',
    description: 'Área simulada o Revisión manual',
  })
  suggestedArea!: string;
}

export class PaginatedAdminReportsDto extends OmitType(PaginatedReportsDto, [
  'data',
] as const) {
  @ApiProperty({ type: [AdminReportResponseDto] })
  data!: AdminReportResponseDto[];
}

export class ReportHistoryResponseDto {
  @ApiProperty({
    type: String,
    enum: [...REPORT_STATUSES],
    nullable: true,
    example: null,
  })
  previousStatus!: ReportStatus | null;
  @ApiProperty({ enum: [...REPORT_STATUSES], example: 'pending' })
  newStatus!: ReportStatus;
  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Reporte creado por el ciudadano',
  })
  comment!: string | null;
  @ApiProperty({ example: '2026-12-22T15:00:00Z' }) createdAt!: Date;
}
