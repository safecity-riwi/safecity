import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiOkResponse,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard.js';
import { ListCategoriesUseCase } from '../../application/use-cases/list-categories.use-case.js';
import { GetCategoryUseCase } from '../../application/use-cases/get-category.use-case.js';
import { CategoryResponseDto } from '../dto/category-response.dto.js';

@ApiTags('Categories')
@ApiBearerAuth()
@ApiUnauthorizedResponse({ description: 'Autenticación requerida' })
@UseGuards(JwtAuthGuard)
@Controller('categories')
export class CategoriesController {
  constructor(
    private readonly list: ListCategoriesUseCase,
    private readonly get: GetCategoryUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Consultar categorías activas' })
  @ApiOkResponse({ type: [CategoryResponseDto] })
  getCategories() {
    return this.list.execute();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consultar una categoría activa' })
  @ApiOkResponse({ type: CategoryResponseDto })
  @ApiBadRequestResponse({ description: 'UUID inválido' })
  @ApiNotFoundResponse({ description: 'Categoría no disponible' })
  async getCategory(@Param('id', ParseUUIDPipe) id: string) {
    const category = await this.get.execute(id);
    if (!category) throw new NotFoundException('Categoría no disponible');
    return category;
  }
}
