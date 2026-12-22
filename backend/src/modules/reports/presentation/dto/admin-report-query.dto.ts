import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsISO8601, Matches } from 'class-validator';
import {
  REPORT_PRIORITIES,
  type ReportPriority,
} from '../../domain/types/report-priority.type.js';
import { ReportQueryDto } from './report-query.dto.js';

const timestamp =
  /^(?!0000)\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?(?:Z|[+-](?:0\d|1[0-3]):[0-5]\d|[+-]14:00)$/;

export class AdminReportQueryDto extends ReportQueryDto {
  @ApiPropertyOptional({
    type: 'integer',
    default: 1,
    minimum: 1,
    maximum: 2147483647,
  })
  declare page: number;

  @ApiPropertyOptional({
    type: 'integer',
    default: 20,
    minimum: 1,
    maximum: 100,
  })
  declare limit: number;

  @ApiPropertyOptional({
    type: String,
    enum: [...REPORT_PRIORITIES],
    example: 'medium',
  })
  @IsOptional()
  @IsIn(REPORT_PRIORITIES)
  priority?: ReportPriority;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    example: '2026-12-01T00:00:00-05:00',
    description: 'Creación desde este instante, inclusive',
  })
  @IsOptional()
  @Matches(timestamp)
  @IsISO8601({ strict: true })
  fromDate?: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    example: '2026-12-22T18:00:00-05:00',
    description: 'Creación hasta este instante, inclusive',
  })
  @IsOptional()
  @Matches(timestamp)
  @IsISO8601({ strict: true })
  toDate?: string;
}
