import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().int().positive().default(8000),
    MONGODB_URI: z.string().trim().default(''),
    CORS_ORIGIN: z.string().trim().default('http://localhost:3000'),
  })
  .superRefine((data, ctx) => {
    if (data.NODE_ENV !== 'test' && data.MONGODB_URI.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['MONGODB_URI'],
        message: 'MONGODB_URI is required when NODE_ENV is not test',
      });
    }
  });

export type Env = z.infer<typeof envSchema>;

/**
 * Parses and validates process environment variables against the Zod schema.
 */
export function parseEnv(rawEnv: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(rawEnv);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment variables: ${formatted}`);
  }

  return parsed.data;
}

export const env: Env = parseEnv();
