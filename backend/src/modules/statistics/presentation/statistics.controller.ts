import {
  Controller,
  Get,
  Query,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../common/guards/roles.guard.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type.js';
import { Statistics } from '../application/statistics.js';
import {
  StatisticsQueryDto,
  SummaryDto,
  StatusDto,
  CategoryDto,
  ZoneDto,
} from './statistics.dto.js';

@ApiTags('Statistics')
@ApiBearerAuth()
@ApiBadRequestResponse({
  description: 'Fecha, rango, categoría o zona inválida',
})
@ApiUnauthorizedResponse({ description: 'Se requiere una sesión válida' })
@ApiForbiddenResponse({
  description:
    'Solo funcionarios y administradores según su bandeja de gestión',
})
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('operator', 'admin')
@Controller('statistics')
export class StatisticsController {
  constructor(private readonly statistics: Statistics) {}
  private validate(query: StatisticsQueryDto) {
    if (
      query.fromDate &&
      query.toDate &&
      Date.parse(query.fromDate) > Date.parse(query.toDate)
    )
      throw new BadRequestException('fromDate no puede ser posterior a toDate');
    return query;
  }
  @Get('summary')
  @ApiOperation({ summary: 'Resumen de reportes visibles' })
  @ApiOkResponse({ type: SummaryDto })
  summary(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: StatisticsQueryDto,
  ) {
    return this.statistics.summary(user, this.validate(query));
  }
  @Get('by-status')
  @ApiOperation({ summary: 'Reportes visibles por estado' })
  @ApiOkResponse({ type: [StatusDto] })
  byStatus(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: StatisticsQueryDto,
  ) {
    return this.statistics.byStatus(user, this.validate(query));
  }
  @Get('by-category')
  @ApiOperation({ summary: 'Reportes visibles por categoría' })
  @ApiOkResponse({ type: [CategoryDto] })
  byCategory(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: StatisticsQueryDto,
  ) {
    return this.statistics.byCategory(user, this.validate(query));
  }
  @Get('by-zone')
  @ApiOperation({ summary: 'Reportes visibles sin clasificación territorial' })
  @ApiOkResponse({ type: [ZoneDto] })
  byZone(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: StatisticsQueryDto,
  ) {
    return this.statistics.byZone(user, this.validate(query));
  }
}
