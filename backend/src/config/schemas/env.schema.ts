import { z } from 'zod';

export const envSchema = z.object({
  // Application
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),

  PORT: z.coerce.number().int().min(1).max(65535).default(3000),

  API_PREFIX: z.string().min(1).default('api/v1'),

  CORS_ORIGIN: z.url().default('http://localhost:5173'),

  APP_NAME: z.string().min(1).default('SafeCity API'),

  // Database
  DATABASE_HOST: z.string().min(1).default('localhost'),

  DATABASE_PORT: z.coerce.number().int().min(1).max(65535).default(5432),

  DATABASE_NAME: z.string().min(1),

  DATABASE_USER: z.string().min(1),

  DATABASE_PASSWORD: z.string().min(1),
});

export const apiEnvSchema = envSchema.extend({
  CLOUDINARY_CLOUD_NAME: z.string().trim().min(1),
  CLOUDINARY_API_KEY: z.string().trim().min(1),
  CLOUDINARY_API_SECRET: z.string().trim().min(1),
  EVIDENCE_MAX_FILE_SIZE_MB: z.coerce
    .number()
    .int()
    .positive()
    .max(5)
    .default(5),
  EVIDENCE_MAX_PER_TYPE: z.coerce.number().int().positive().default(3),
  API_PUBLIC_ORIGIN: z
    .url()
    .regex(/^https?:\/\/[^/?#@]+$/)
    .optional(),
  // Authentication
  JWT_SECRET: z.string().trim().min(32),

  JWT_EXPIRES_IN: z.coerce.number().int().positive().default(3600),
});

export type EnvironmentVariables = z.infer<typeof apiEnvSchema>;
