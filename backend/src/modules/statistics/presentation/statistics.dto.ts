import { ApiProperty, ApiPropertyOptional, PickType } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';
import { AdminReportQueryDto } from '../../reports/presentation/dto/admin-report-query.dto.js';
import {
  REPORT_STATUSES,
  type ReportStatus,
} from '../../reports/domain/types/report-status.type.js';
import { UNCLASSIFIED } from '../domain/metrics.js';

export class StatisticsQueryDto extends PickType(AdminReportQueryDto, [
  'categoryId',
  'fromDate',
  'toDate',
] as const) {
  @ApiPropertyOptional({
    type: String,
    enum: [UNCLASSIFIED],
    description: 'Único valor disponible hasta definir zonas.',
  })
  @IsOptional()
  @IsIn([UNCLASSIFIED])
  zone?: string;
}
export class SummaryDto {
  @ApiProperty({ type: 'integer', example: 10 }) totalReports!: number;
  @ApiProperty({ type: 'integer', example: 3 }) pendingReports!: number;
  @ApiProperty({ type: 'integer', example: 4 }) activeReports!: number;
  @ApiProperty({ type: 'integer', example: 2 }) resolvedReports!: number;
  @ApiProperty({ type: 'integer', example: 1 }) rejectedReports!: number;
}
class TotalDto {
  @ApiProperty({ type: 'integer', example: 3 }) total!: number;
}
export class StatusDto extends TotalDto {
  @ApiProperty({ enum: [...REPORT_STATUSES], example: 'pending' })
  status!: ReportStatus;
}
export class CategoryDto extends TotalDto {
  @ApiProperty({ type: String, format: 'uuid' }) categoryId!: string;
  @ApiProperty({ type: String, example: 'Huecos' }) categoryName!: string;
}
export class ZoneDto extends TotalDto {
  @ApiProperty({ type: String, example: UNCLASSIFIED }) zone!: string;
}
