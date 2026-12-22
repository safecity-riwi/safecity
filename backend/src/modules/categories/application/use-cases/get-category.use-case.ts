import type { CategoryRepository } from '../ports/category.repository.js';
export class GetCategoryUseCase {
  constructor(private readonly categories: CategoryRepository) {}
  execute(id: string) {
    return this.categories.findActiveById(id);
  }
}
