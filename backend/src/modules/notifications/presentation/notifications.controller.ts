import {
  Controller,
  Get,
  Patch,
  UseGuards,
  Param,
  ParseUUIDPipe,
  Query,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiBadRequestResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard.js';
import { CurrentUser } from '../../../common/decorators/current-user.decorator.js';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type.js';
import {
  Notifications,
  NotificationAccessDenied,
} from '../application/notifications.js';
import {
  NotificationQueryDto,
  NotificationDto,
  NotificationPageDto,
  UnreadCountDto,
} from './notification.dto.js';

@ApiTags('Notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@ApiUnauthorizedResponse({ description: 'Se requiere una sesión válida' })
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notifications: Notifications) {}
  @Get()
  @ApiOperation({
    summary: 'Consultar avisos propios del más reciente al más antiguo',
  })
  @ApiOkResponse({ type: NotificationPageDto })
  @ApiBadRequestResponse({ description: 'Filtro o paginación inválidos' })
  list(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: NotificationQueryDto,
  ) {
    return this.notifications.list(user.id, query);
  }
  @Get('unread-count')
  @ApiOperation({ summary: 'Contar avisos propios sin leer' })
  @ApiOkResponse({ type: UnreadCountDto })
  unread(@CurrentUser() user: AuthenticatedUser) {
    return this.notifications.unread(user.id);
  }
  @Patch(':id/read')
  @ApiOperation({
    summary: 'Marcar un aviso propio y conservar la primera fecha de lectura',
  })
  @ApiParam({ name: 'id', type: String, format: 'uuid' })
  @ApiOkResponse({ type: NotificationDto })
  @ApiBadRequestResponse({ description: 'UUID inválido' })
  @ApiForbiddenResponse({ description: 'Aviso de otro usuario' })
  @ApiNotFoundResponse({ description: 'Aviso inexistente' })
  async read(
    @CurrentUser() user: AuthenticatedUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    try {
      const row = await this.notifications.read(user.id, id);
      if (!row) throw new NotFoundException('Notificación no encontrada');
      return row;
    } catch (error) {
      if (error instanceof NotificationAccessDenied)
        throw new ForbiddenException('No puedes modificar esta notificación');
      throw error;
    }
  }
}
