import type { AuthenticatedUser } from '../../../common/types/authenticated-user.type.js';
import {
  summarize,
  UNCLASSIFIED,
  type StatusTotal,
  type CategoryTotal,
} from '../domain/metrics.js';

export interface StatisticsFilters {
  fromDate?: string;
  toDate?: string;
  categoryId?: string;
  zone?: string;
}
export const STATISTICS = Symbol('STATISTICS');
export interface StatisticsRepository {
  statuses(
    user: AuthenticatedUser,
    filters: StatisticsFilters,
  ): Promise<StatusTotal[]>;
  categories(
    user: AuthenticatedUser,
    filters: StatisticsFilters,
  ): Promise<CategoryTotal[]>;
}
export class Statistics {
  constructor(private readonly repo: StatisticsRepository) {}
  async summary(user: AuthenticatedUser, filters: StatisticsFilters) {
    return summarize(await this.repo.statuses(user, filters));
  }
  byStatus(user: AuthenticatedUser, filters: StatisticsFilters) {
    return this.repo.statuses(user, filters);
  }
  byCategory(user: AuthenticatedUser, filters: StatisticsFilters) {
    return this.repo.categories(user, filters);
  }
  async byZone(user: AuthenticatedUser, filters: StatisticsFilters) {
    const { totalReports } = await this.summary(user, filters);
    return totalReports ? [{ zone: UNCLASSIFIED, total: totalReports }] : [];
  }
}
