import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryEntity } from './infrastructure/persistence/entities/category.entity.js';
import { TypeOrmCategoryRepository } from './infrastructure/persistence/repositories/typeorm-category.repository.js';
import {
  CATEGORY_REPOSITORY,
  type CategoryRepository,
} from './application/ports/category.repository.js';
import { ListCategoriesUseCase } from './application/use-cases/list-categories.use-case.js';
import { GetCategoryUseCase } from './application/use-cases/get-category.use-case.js';
import { CategoriesController } from './presentation/controllers/categories.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([CategoryEntity])],
  controllers: [CategoriesController],
  providers: [
    { provide: CATEGORY_REPOSITORY, useClass: TypeOrmCategoryRepository },
    {
      provide: ListCategoriesUseCase,
      useFactory: (categories: CategoryRepository) =>
        new ListCategoriesUseCase(categories),
      inject: [CATEGORY_REPOSITORY],
    },
    {
      provide: GetCategoryUseCase,
      useFactory: (categories: CategoryRepository) =>
        new GetCategoryUseCase(categories),
      inject: [CATEGORY_REPOSITORY],
    },
  ],
  exports: [CATEGORY_REPOSITORY],
})
export class CategoriesModule {}
