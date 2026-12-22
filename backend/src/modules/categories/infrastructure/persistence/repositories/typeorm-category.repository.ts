import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { CategoryRepository } from '../../../application/ports/category.repository.js';
import type { Category } from '../../../domain/models/category.model.js';
import { CategoryEntity } from '../entities/category.entity.js';

@Injectable()
export class TypeOrmCategoryRepository implements CategoryRepository {
  constructor(
    @InjectRepository(CategoryEntity)
    private readonly categories: Repository<CategoryEntity>,
  ) {}
  async findAllActive(): Promise<Category[]> {
    const rows = await this.categories.find({
      where: { isActive: true },
      order: { name: 'ASC' },
    });
    return rows.map((row) => this.toDomain(row));
  }
  async findActiveById(id: string): Promise<Category | null> {
    const row = await this.categories.findOneBy({ id, isActive: true });
    return row ? this.toDomain(row) : null;
  }
  private toDomain({
    id,
    code,
    name,
    description,
    isActive,
  }: CategoryEntity): Category {
    return { id, code, name, description, isActive };
  }
}
