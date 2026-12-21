import { DataSource } from 'typeorm';

import { envSchema } from '../../config/schemas/env.schema.js';

const env = envSchema.parse(process.env);

const migrationsPath =
  import.meta.dirname.replaceAll('\\', '/') + '/migrations/*.js';

export const AppDataSource = new DataSource({
  type: 'postgres',

  host: env.DATABASE_HOST,
  port: env.DATABASE_PORT,
  database: env.DATABASE_NAME,
  username: env.DATABASE_USER,
  password: env.DATABASE_PASSWORD,

  synchronize: false,
  migrationsRun: false,

  migrations: [migrationsPath],
  migrationsTableName: 'migrations',
});
