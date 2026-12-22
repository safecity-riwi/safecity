import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiUnauthorizedResponse,
  ApiForbiddenResponse,
} from '@nestjs/swagger';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator.js';
import { Roles } from '../../../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../common/guards/roles.guard.js';
import type { AuthenticatedUser } from '../../../../common/types/authenticated-user.type.js';
import { ListActiveOperatorsUseCase } from '../../application/use-cases/list-active-operators.use-case.js';
import { OperatorResponseDto } from '../dto/operator-response.dto.js';
import { UserProfileResponseDto } from '../dto/user-profile-response.dto.js';

@ApiTags('Users')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Autenticación requerida o inválida' })
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly listActiveOperators: ListActiveOperatorsUseCase,
  ) {}

  @Get('me')
  @ApiOperation({
    summary: 'Consultar perfil autenticado',
    operationId: 'getCurrentUser',
  })
  @ApiOkResponse({ type: UserProfileResponseDto })
  getCurrentUser(
    @CurrentUser() user: AuthenticatedUser,
  ): UserProfileResponseDto {
    return user;
  }

  @Get('operators')
  @Roles('operator', 'admin')
  @ApiOperation({
    summary: 'Consultar operadores activos',
    operationId: 'getOperators',
  })
  @ApiOkResponse({ type: [OperatorResponseDto] })
  @ApiForbiddenResponse({ description: 'Se requiere el rol operator o admin' })
  getOperators(): Promise<OperatorResponseDto[]> {
    return this.listActiveOperators.execute();
  }
}
