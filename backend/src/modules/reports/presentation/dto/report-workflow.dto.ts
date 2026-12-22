import {
  REPORT_STATUSES,
  type ReportStatus,
} from '../../domain/types/report-status.type.js';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsString, IsUUID, ValidateIf } from 'class-validator';
import {
  REPORT_PRIORITIES,
  type ReportPriority,
} from '../../domain/types/report-priority.type.js';
import type {
  AssignmentRequest,
  ReportAssignment,
} from '../../domain/models/report-assignment.model.js';

export class ChangeReportStatusDto {
  @ApiProperty({
    enum: [...REPORT_STATUSES],
    example: 'in_review',
    description:
      'Estado de destino. assigned requiere el POST de asignaciones.',
  })
  @IsIn(REPORT_STATUSES)
  status!: ReportStatus;
  @ApiPropertyOptional({
    example: 'Reporte recibido para revisión.',
    description:
      'Público para resolved y rejected. Obligatorio al rechazar. No incluya notas internas en comentarios públicos.',
  })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString()
  comment?: string;
}

export class UpdateReportPriorityDto {
  @ApiProperty({ enum: [...REPORT_PRIORITIES], example: 'high' })
  @IsIn(REPORT_PRIORITIES)
  priority!: ReportPriority;
}
export class AssignReportDto implements AssignmentRequest {
  @ApiProperty({
    format: 'uuid',
    example: '835a13bc-f738-4003-8b28-7bd7f85228da',
  })
  @IsUUID()
  operatorId!: string;

  @ApiPropertyOptional({ example: 'Revisar el alumbrado en la calle 72.' })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsString()
  notes?: string;

  @ApiPropertyOptional({
    format: 'uuid',
    description:
      'Omitir al asignar por primera vez. Para reasignar, usar activeAssignmentId del listado administrativo.',
  })
  @ValidateIf((_, value: unknown) => value !== undefined)
  @IsUUID()
  expectedAssignmentId?: string;
}
export class ReportAssignmentResponseDto implements ReportAssignment {
  @ApiProperty({ format: 'uuid' }) id!: string;
  @ApiProperty({ format: 'uuid' }) reportId!: string;
  @ApiProperty({ format: 'uuid' }) operatorId!: string;
  @ApiProperty({ example: true }) isActive!: boolean;
  @ApiProperty({ format: 'date-time', example: '2026-12-22T15:00:00Z' })
  assignedAt!: Date;
}
