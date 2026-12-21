import { z } from 'zod';

export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z.coerce.number().int().min(1).max(65535).default(3000),

  API_PREFIX: z.string().min(1).default('api/v1'),

  CORS_ORIGIN: z.url().default('http://localhost:5173'),

  APP_NAME: z.string().min(1).default('SafeCity API'),

  //DataBase

  DATABASE_HOST: z.string().min(1).default('localhost'),

  DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(5432),

  DATABASE_NAME: z.string().min(1),

  DATABASE_USER: z.string().min(1),

  DATABASE_PASSWORD: z.string().min(1),
});

export type EnvironmentVariables = z.infer<typeof envSchema>;
