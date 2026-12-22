import { ChangeReportStatusUseCase } from '../../application/use-cases/change-report-status.use-case.js';
import { AssignReportUseCase } from '../../application/use-cases/assign-report.use-case.js';
import { UpdateReportPriorityUseCase } from '../../application/use-cases/update-report-priority.use-case.js';
import {
  AssignReportDto,
  ChangeReportStatusDto,
  UpdateReportPriorityDto,
  ReportAssignmentResponseDto,
} from '../dto/report-workflow.dto.js';
import { ListReportsUseCase } from '../../application/use-cases/list-reports.use-case.js';
import { GetReportHistoryUseCase } from '../../application/use-cases/get-report-history.use-case.js';
import { AdminReportQueryDto } from '../dto/admin-report-query.dto.js';
import {
  PaginatedAdminReportsDto,
  ReportHistoryResponseDto,
} from '../dto/admin-report-response.dto.js';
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
  ApiParam,
  ApiBody,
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
  InvalidReportDateRangeError,
  AssignmentConflictError,
  MissingRejectionReasonError,
  StatusConflictError,
  InvalidOperatorError,
  PriorityConflictError,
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
    private readonly changeStatus: ChangeReportStatusUseCase,
    private readonly assign: AssignReportUseCase,
    private readonly priority: UpdateReportPriorityUseCase,
    private readonly management: ListReportsUseCase,
    private readonly history: GetReportHistoryUseCase,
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

  @Get()
  @Roles('operator', 'admin')
  @ApiOperation({
    summary: 'Consultar reportes para gestión',
    description:
      'Administrador: todos los vigentes. Funcionario: pendientes, en revisión o con asignación activa propia. Fechas de creación inclusivas con zona horaria. Las sugerencias no modifican el reporte.',
  })
  @ApiOkResponse({ type: PaginatedAdminReportsDto })
  @ApiBadRequestResponse({
    description: 'Filtros, paginación o intervalo inválidos',
  })
  async listReports(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: AdminReportQueryDto,
  ) {
    try {
      return await this.management.execute(user, query);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Get(':id/history')
  @Roles('citizen', 'operator', 'admin')
  @ApiOperation({
    summary: 'Consultar historial cronológico',
    description:
      'Disponible para el propietario y el personal con acceso en la bandeja de gestión.',
  })
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'Identificador del reporte',
  })
  @ApiOkResponse({ type: [ReportHistoryResponseDto] })
  @ApiNotFoundResponse({ description: 'Reporte no encontrado' })
  async getHistory(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    try {
      return await this.history.execute(id, user);
    } catch (error) {
      this.handleError(error);
    }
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

  @Patch(':id/status')
  @Roles('operator', 'admin')
  @ApiParam({
    name: 'id',
    type: String,
    format: 'uuid',
    description: 'UUID del reporte',
  })
  @ApiOperation({
    summary: 'Cambiar el estado de un reporte',
    description:
      'Funcionario o administrador para revisar y rechazar. Solo responsable o administrador para iniciar y resolver. Cierre exclusivo del administrador. Resolver y cerrar requieren evidencia de solución.',
  })
  @ApiOkResponse({ type: ReportResponseDto })
  @ApiBadRequestResponse({
    description:
      'Estado, UUID o comentario inválido. El rechazo requiere motivo.',
  })
  @ApiNotFoundResponse({ description: 'Reporte no encontrado' })
  @ApiConflictResponse({
    description:
      'Transición incompatible, asignación inconsistente o falta evidencia de solución',
  })
  async updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: ChangeReportStatusDto,
  ) {
    try {
      return await this.changeStatus.execute(
        id,
        user,
        body.status,
        body.comment,
      );
    } catch (error) {
      this.handleError(error);
    }
  }

  @Patch(':id/priority')
  @Roles('operator', 'admin')
  @ApiParam({
    name: 'id',
    format: 'uuid',
    type: String,
    description: 'UUID del reporte',
  })
  @ApiOperation({
    summary: 'Actualizar la prioridad de un reporte',
    description:
      'Administrador o funcionario en revisión. En assigned e in_progress solo el administrador o el funcionario asignado. Repetir la prioridad conserva la fecha de actualización.',
  })
  @ApiOkResponse({ type: ReportResponseDto })
  @ApiBadRequestResponse({ description: 'UUID, prioridad o campos inválidos' })
  @ApiNotFoundResponse({ description: 'Reporte no encontrado' })
  @ApiConflictResponse({
    description: 'El estado no admite cambios de prioridad',
  })
  async updatePriority(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: UpdateReportPriorityDto,
  ) {
    try {
      return await this.priority.execute(id, user, body.priority);
    } catch (error) {
      this.handleError(error);
    }
  }

  @Post(':id/assignments')
  @ApiBody({
    type: AssignReportDto,
    examples: {
      initial: {
        summary: 'Asignación inicial o autoasignación',
        value: {
          operatorId: '835a13bc-f738-4003-8b28-7bd7f85228da',
          notes: 'Revisar el alumbrado en la calle 72.',
        },
      },
      replacement: {
        summary: 'Reasignación administrativa',
        value: {
          operatorId: '22222222-2222-4222-8222-222222222222',
          expectedAssignmentId: '33333333-3333-4333-8333-333333333333',
        },
      },
    },
  })
  @Roles('operator', 'admin')
  @ApiParam({
    name: 'id',
    format: 'uuid',
    type: String,
    description: 'UUID del reporte',
  })
  @ApiOperation({
    summary: 'Asignar o reasignar un funcionario activo',
    description:
      'En in_review el administrador asigna o el funcionario se autoasigna sin expectedAssignmentId. En assigned o in_progress solo el administrador puede reemplazar al responsable indicando expectedAssignmentId.',
  })
  @ApiCreatedResponse({ type: ReportAssignmentResponseDto })
  @ApiBadRequestResponse({
    description: 'Datos inválidos o funcionario no habilitado',
  })
  @ApiNotFoundResponse({ description: 'Reporte no encontrado' })
  @ApiConflictResponse({
    description: 'Estado incompatible, asignación duplicada o desactualizada',
  })
  async assignReport(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: AssignReportDto,
  ) {
    try {
      return await this.assign.execute(id, user, body);
    } catch (error) {
      this.handleError(error);
    }
  }

  private handleError(error: unknown): never {
    if (error instanceof MissingRejectionReasonError)
      throw new BadRequestException('Indique el motivo del rechazo');
    if (error instanceof StatusConflictError)
      throw new ConflictException(error.message);
    if (error instanceof InvalidOperatorError)
      throw new BadRequestException('El funcionario no está habilitado');
    if (error instanceof AssignmentConflictError)
      throw new ConflictException(
        'La asignación no coincide con el estado o responsable vigente',
      );
    if (error instanceof PriorityConflictError)
      throw new ConflictException('El estado no admite cambios de prioridad');
    if (error instanceof InvalidReportDateRangeError)
      throw new BadRequestException('fromDate no puede ser posterior a toDate');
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
