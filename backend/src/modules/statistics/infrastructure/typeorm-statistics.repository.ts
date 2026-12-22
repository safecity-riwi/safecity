import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type.js';
import { visibleReports } from '../../reports/infrastructure/persistence/visible-reports.js';
import type {
  StatisticsRepository,
  StatisticsFilters,
} from '../application/statistics.js';
import type { StatusTotal, CategoryTotal } from '../domain/metrics.js';

@Injectable()
export class TypeOrmStatisticsRepository implements StatisticsRepository {
  constructor(private readonly db: DataSource) {}
  private filtered(
    user: AuthenticatedUser,
    { fromDate, toDate, categoryId }: StatisticsFilters,
  ) {
    const query = visibleReports(this.db, user);
    if (fromDate) query.andWhere('report.createdAt >= :fromDate', { fromDate });
    if (toDate) query.andWhere('report.createdAt <= :toDate', { toDate });
    if (categoryId)
      query.andWhere('report.categoryId = :categoryId', { categoryId });
    return query;
  }
  statuses(user: AuthenticatedUser, filters: StatisticsFilters) {
    return this.filtered(user, filters)
      .select('report.currentStatus', 'status')
      .addSelect('COUNT(*)::int', 'total')
      .groupBy('report.currentStatus')
      .orderBy('report.currentStatus', 'ASC')
      .getRawMany<StatusTotal>();
  }
  categories(user: AuthenticatedUser, filters: StatisticsFilters) {
    return this.filtered(user, filters)
      .innerJoin('report.category', 'category')
      .select('category.id', 'categoryId')
      .addSelect('category.name', 'categoryName')
      .addSelect('COUNT(*)::int', 'total')
      .groupBy('category.id')
      .addGroupBy('category.name')
      .orderBy('category.name', 'ASC')
      .addOrderBy('category.id', 'ASC')
      .getRawMany<CategoryTotal>();
  }
}
