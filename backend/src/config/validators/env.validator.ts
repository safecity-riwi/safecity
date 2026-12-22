import {
  apiEnvSchema,
  type EnvironmentVariables,
} from '../schemas/env.schema.js';

export function validateEnv(
  config: Record<string, unknown>,
): EnvironmentVariables {
  const result = apiEnvSchema.safeParse(config);

  if (!result.success) {
    const errors = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('\n');

    throw new Error(`Environment configuration validation failed:\n${errors}`);
  }

  return result.data;
}
