import {
  Controller,
  UseGuards,
  Post,
  Get,
  Patch,
  Body,
  Param,
  Query,
  ParseUUIDPipe,
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../common/guards/roles.guard.js';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import { CreateReportUseCase } from '../../application/use-cases/create-report.use-case.js';
import { GetReportUseCase } from '../../application/use-cases/get-report.use-case.js';
import { ListMyReportsUseCase } from '../../application/use-cases/list-my-reports.use-case.js';
import { UpdateReportUseCase } from '../../application/use-cases/update-report.use-case.js';
import {
  ReportNotFoundError,
  ReportAccessDeniedError,
  ReportNotEditableError,
  InvalidCategoryError,
  EmptyReportUpdateError,
} from '../../application/errors/report.errors.js';
import { CreateReportDto, UpdateReportDto } from '../dto/create-report.dto.js';
import { ReportQueryDto } from '../dto/report-query.dto.js';
import {
  ReportResponseDto,
  PaginatedReportsDto,
} from '../dto/report-response.dto.js';

@ApiTags('Reports')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Autenticación requerida' })
@ApiBadRequestResponse({
  description: 'Datos inválidos o categoría no disponible',
})
@ApiForbiddenResponse({ description: 'Sin permiso para esta operación' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reports')
export class ReportsController {
  constructor(
    private readonly create: CreateReportUseCase,
    private readonly list: ListMyReportsUseCase,
    private readonly get: GetReportUseCase,
    private readonly update: UpdateReportUseCase,
  ) {}

  @Post()
  @Roles('citizen')
  @ApiOperation({ summary: 'Crear un reporte ciudadano' })
  @ApiCreatedResponse({ type: ReportResponseDto })
  async createReport(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: CreateReportDto,
  ) {
    try {
      return await this.create.execute(user.id, body);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Get('me')
  @Roles('citizen')
  @ApiOperation({ summary: 'Consultar mis reportes por estado y categoría' })
  @ApiOkResponse({ type: PaginatedReportsDto })
  getMyReports(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: ReportQueryDto,
  ) {
    return this.list.execute(user.id, query);
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Consultar detalle como propietario, funcionario o administrador',
  })
  @ApiOkResponse({ type: ReportResponseDto })
  @ApiNotFoundResponse({ description: 'Reporte no encontrado' })
  async getReport(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    try {
      return await this.get.execute(id, user);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Patch(':id')
  @Roles('citizen')
  @ApiOperation({ summary: 'Editar un reporte propio pendiente' })
  @ApiOkResponse({ type: ReportResponseDto })
  @ApiNotFoundResponse({ description: 'Reporte no encontrado' })
  @ApiConflictResponse({ description: 'El reporte ya no admite cambios' })
  async updateReport(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: UpdateReportDto,
  ) {
    try {
      return await this.update.execute(id, user.id, body);
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    if (error instanceof ReportNotFoundError)
      throw new NotFoundException('Reporte no encontrado');
    if (error instanceof ReportAccessDeniedError)
      throw new ForbiddenException('Acceso denegado');
    if (error instanceof ReportNotEditableError)
      throw new ConflictException('El reporte ya no admite cambios');
    if (error instanceof InvalidCategoryError)
      throw new BadRequestException('Categoría no disponible');
    if (error instanceof EmptyReportUpdateError)
      throw new BadRequestException('Envíe al menos un campo editable');
    throw error;
  }
}
