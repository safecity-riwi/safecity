import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsOptional, IsUUID, IsIn, Min, Max } from 'class-validator';

import {
  REPORT_STATUSES,
  type ReportStatus,
} from '../../domain/types/report-status.type.js';

function parseInteger({ value }: { value: unknown }) {
  return typeof value === 'string' && /^\d+$/.test(value) ? Number(value) : NaN;
}

export class ReportQueryDto {
  @ApiPropertyOptional({
    type: 'integer',
    description: 'Número de página',
    default: 1,
    minimum: 1,
    maximum: 2147483647,
    example: 1,
  })
  @Transform(parseInteger)
  @IsInt()
  @Min(1)
  @Max(2147483647)
  page: number = 1;

  @ApiPropertyOptional({
    type: 'integer',
    description: 'Cantidad de reportes por página',
    default: 20,
    minimum: 1,
    maximum: 100,
    example: 10,
  })
  @Transform(parseInteger)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 20;

  @ApiPropertyOptional({
    enum: [...REPORT_STATUSES],
    description: 'Filtrar por estado del reporte',
  })
  @IsOptional()
  @IsIn(REPORT_STATUSES)
  status?: ReportStatus;

  @ApiPropertyOptional({
    type: String,
    format: 'uuid',
    description: 'Filtrar por categoría',
  })
  @IsOptional()
  @IsUUID()
  categoryId?: string;
}
