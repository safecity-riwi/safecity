import {
  ApiProperty,
  ApiPropertyOptional,
  PickType,
  OmitType,
} from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { AdminReportQueryDto } from '../../reports/presentation/dto/admin-report-query.dto.js';
import { PaginatedReportsDto } from '../../reports/presentation/dto/report-response.dto.js';

export class NotificationQueryDto extends PickType(AdminReportQueryDto, [
  'page',
  'limit',
] as const) {
  @ApiPropertyOptional({ type: Boolean, example: false })
  @Transform(({ value }: { value: unknown }) =>
    value === 'true' ? true : value === 'false' ? false : value,
  )
  @IsOptional()
  @IsBoolean()
  isRead?: boolean;
}
export class NotificationDto {
  @ApiProperty({ type: String, format: 'uuid' }) id!: string;
  @ApiProperty({ type: String, format: 'uuid' }) reportId!: string;
  @ApiProperty({ type: String, example: 'Reporte en revisión' }) title!: string;
  @ApiProperty({
    type: String,
    example: 'Recibimos tu reporte y estamos revisándolo.',
  })
  message!: string;
  @ApiProperty({ type: Boolean, example: false }) isRead!: boolean;
  @ApiProperty({ type: String, format: 'date-time' }) createdAt!: Date;
  @ApiProperty({ type: String, format: 'date-time', nullable: true })
  readAt!: Date | null;
}
export class NotificationPageDto extends OmitType(PaginatedReportsDto, [
  'data',
] as const) {
  @ApiProperty({ type: [NotificationDto] }) data!: NotificationDto[];
}
export class UnreadCountDto {
  @ApiProperty({ type: 'integer', minimum: 0, example: 2 })
  unreadCount!: number;
}
