import type { Category } from '../../domain/models/category.model.js';

export const CATEGORY_REPOSITORY = Symbol('CATEGORY_REPOSITORY');
export interface CategoryRepository {
  findAllActive(): Promise<Category[]>;
  findActiveById(id: string): Promise<Category | null>;
}
