import { Module } from '@nestjs/common';

import {
  Statistics,
  STATISTICS,
  type StatisticsRepository,
} from './application/statistics.js';
import { TypeOrmStatisticsRepository } from './infrastructure/typeorm-statistics.repository.js';
import { StatisticsController } from './presentation/statistics.controller.js';

@Module({
  controllers: [StatisticsController],
  providers: [
    { provide: STATISTICS, useClass: TypeOrmStatisticsRepository },
    {
      provide: Statistics,
      inject: [STATISTICS],
      useFactory: (repo: StatisticsRepository) => new Statistics(repo),
    },
  ],
})
export class StatisticsModule {}
