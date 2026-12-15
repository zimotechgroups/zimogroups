import dotenv from 'dotenv';
import { z } from 'zod';

// Load .env file
dotenv.config();

const EnvSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z
      .string()
      .default('5000')
      .transform((val) => parseInt(val, 10))
      .pipe(z.number().positive()),
    CLIENT_ORIGIN: z.string().default('http://localhost:5173'),

    // Database Configuration
    DATABASE_URL: z.string().optional(),
    DB_HOST: z.string().default('127.0.0.1'),
    DB_PORT: z
      .string()
      .default('5432')
      .transform((val) => parseInt(val, 10)),
    DB_NAME: z.string().default('zimo_groups'),
    DB_USER: z.string().default('postgres'),
    DB_PASSWORD: z.string().default('postgres'),
    DB_SSL: z.string().default('false'),

    // Security & JWT Authentication
    JWT_SECRET: z
      .string()
      .min(16, 'JWT_SECRET must be at least 16 characters in non-production')
      .default('zimo-groups-enterprise-dev-secret-key-2026-fallback'),
    JWT_EXPIRES_IN: z.string().default('8h'),
    INITIAL_ADMIN_SETUP_TOKEN: z
      .string()
      .optional()
      .refine((val) => !val || val.length >= 16, {
        message: 'INITIAL_ADMIN_SETUP_TOKEN must have at least 16 characters',
      }),

    // Storage Abstraction Driver: 'local' (disk) or 's3' (AWS S3 / Cloudflare R2 / MinIO)
    STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),

    // S3-Compatible Storage (required when STORAGE_DRIVER === 's3')
    S3_ENDPOINT: z.string().optional(),
    S3_REGION: z.string().default('auto'),
    S3_ACCESS_KEY_ID: z.string().optional(),
    S3_SECRET_ACCESS_KEY: z.string().optional(),
    S3_PUBLIC_BUCKET: z.string().default('zimo-public-assets'),
    S3_PRIVATE_BUCKET: z.string().default('zimo-private-resumes'),
    S3_FORCE_PATH_STYLE: z.string().default('true'),

    // Local Disk Storage Paths
    LOCAL_STORAGE_PUBLIC_DIR: z.string().default('server/storage/public'),
    LOCAL_STORAGE_PRIVATE_DIR: z.string().default('server/storage/private'),

    // Compliance & Demarcation
    ENABLE_DEMO_DATA: z
      .string()
      .default('true')
      .transform((val) => val === 'true'),
    CANDIDATE_DATA_RETENTION_DAYS: z
      .string()
      .default('180')
      .transform((val) => parseInt(val, 10)),

    // Notification & Email Configuration
    EMAIL_PROVIDER: z.enum(['mock', 'smtp', 'api']).default('mock'),
    ENABLE_EMAIL_NOTIFICATIONS: z
      .string()
      .default('true')
      .transform((val) => val === 'true'),
    SIMULATE_EMAIL_FAILURE: z
      .string()
      .default('false')
      .transform((val) => val === 'true'),
    SMTP_HOST: z.string().optional(),
    SMTP_PORT: z
      .string()
      .default('587')
      .transform((val) => parseInt(val, 10)),
    SMTP_USER: z.string().optional(),
    SMTP_PASS: z.string().optional(),
    SMTP_FROM: z.string().default('notifications@zimogroups.com'),
    ADMIN_NOTIFICATION_EMAIL: z.string().default('admin@zimogroups.com'),
  })
  .superRefine((data, ctx) => {
    // In production, enforce strong 32-character minimum JWT secret
    if (data.NODE_ENV === 'production') {
      if (data.JWT_SECRET.length < 32) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['JWT_SECRET'],
          message: 'In production, JWT_SECRET must have at least 32 characters of high-entropy randomness.',
        });
      }
      if (!data.DATABASE_URL) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['DATABASE_URL'],
          message: 'In production, DATABASE_URL is strictly required.',
        });
      }
    }

    // In S3 storage mode, require access credentials
    if (data.STORAGE_DRIVER === 's3') {
      if (!data.S3_ACCESS_KEY_ID) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['S3_ACCESS_KEY_ID'],
          message: 'S3_ACCESS_KEY_ID is required when STORAGE_DRIVER is "s3".',
        });
      }
      if (!data.S3_SECRET_ACCESS_KEY) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['S3_SECRET_ACCESS_KEY'],
          message: 'S3_SECRET_ACCESS_KEY is required when STORAGE_DRIVER is "s3".',
        });
      }
    }
  });

export type EnvConfig = z.infer<typeof EnvSchema>;

export function validateEnv(customEnv: Record<string, any> = process.env): EnvConfig {
  const parsed = EnvSchema.safeParse(customEnv);

  if (!parsed.success) {
    const errorDetails = parsed.error.errors.map((err) => `[${err.path.join('.')}]: ${err.message}`).join(', ');
    console.error('\n======================================================');
    console.error('  FATAL: SERVER ENVIRONMENT CONFIGURATION ERROR       ');
    console.error('======================================================');
    parsed.error.errors.forEach((err) => {
      console.error(`  ✗ [${err.path.join('.')}]: ${err.message}`);
    });
    console.error('======================================================\n');

    if (process.env.NODE_ENV === 'test' || customEnv !== process.env) {
      throw new Error(`Invalid environment configuration: ${errorDetails}`);
    } else {
      process.exit(1);
    }
  }

  return parsed.data;
}

export const env = validateEnv();
export default env;
