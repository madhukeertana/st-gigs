import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  API_PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  JWT_ACCESS_SECRET: z.string().min(24),
  JWT_REFRESH_SECRET: z.string().min(24),
  JWT_ACCESS_TTL: z.string().default('15m'),
  JWT_REFRESH_TTL_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  CSRF_SECRET: z.string().min(16),
  FIELD_ENCRYPTION_KEY: z
    .string()
    .regex(/^[0-9a-fA-F]{64}$/, 'FIELD_ENCRYPTION_KEY must be 64 hex chars (32 bytes)'),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  PAYMENT_PROVIDER: z.enum(['mock', 'razorpay']).default('mock'),
  PAYOUT_PROVIDER: z.enum(['mock', 'razorpay']).default('mock'),
  RAZORPAY_WEBHOOK_SECRET: z.string().default('dev-webhook-secret-placeholder'),
  AUTO_APPROVE_HOURS: z.coerce.number().int().min(1).max(720).default(72),
  ENABLE_SWAGGER: z
    .enum(['true', 'false'])
    .default('true')
    .transform((v) => v === 'true'),
  FEATURE_AI_ASSIST: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  FEATURE_GOOGLE_OAUTH: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  DEMO_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
  LOGIN_MAX_FAILED_ATTEMPTS: z.coerce.number().int().min(3).max(20).default(5),
  REMEMBER_ME_REFRESH_TTL: z.string().default('30d'),
  PASSWORD_RESET_TTL_MINUTES: z.coerce.number().int().min(5).max(120).default(30),
  ASSESSOR_INVITE_TTL_HOURS: z.coerce.number().int().min(1).max(168).default(72),
  SKILL_QUIZ_VERSION: z.string().default('2026.2'),
  QUIZ_RETAKE_DAYS: z.coerce.number().int().min(1).max(90).default(7),
  STARTER_PASS_THRESHOLD: z.coerce.number().int().min(1).max(100).default(60),
  STARTER_RETRY_HOURS: z.coerce.number().int().min(1).max(168).default(48),
  STARTER_GIG_PAY_PAISE: z.coerce.number().int().min(0).default(15000),
  REVIEW_BLIND_RELEASE_DAYS: z.coerce.number().int().min(1).max(30).default(7),
  SKILL_SCORE_K_INITIAL: z.coerce.number().min(0.1).max(1).default(0.5),
  SKILL_SCORE_K_MIN: z.coerce.number().min(0.05).max(0.5).default(0.15),
  LEVEL_PROVEN_MIN_SCORE: z.coerce.number().int().min(1).max(100).default(45),
  LEVEL_PROVEN_MIN_GIGS: z.coerce.number().int().min(1).default(3),
  LEVEL_PRO_MIN_SCORE: z.coerce.number().int().min(1).max(100).default(75),
  LEVEL_PRO_MIN_GIGS: z.coerce.number().int().min(1).default(8),
  TEAM_MAX_SIZE: z.coerce.number().int().min(2).max(10).default(6),
  INSIGHTS_CACHE_TTL_SECONDS: z.coerce.number().int().min(5).max(3600).default(60),
  FRAUD_SIGNAL_RETENTION_DAYS: z.coerce.number().int().min(7).max(365).default(90),
});

export type AppEnv = z.infer<typeof envSchema>;

let cachedEnv: AppEnv | null = null;

export function getEnv(): AppEnv {
  if (cachedEnv) return cachedEnv;
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
    process.exit(1);
  }
  cachedEnv = parsed.data;
  return cachedEnv;
}
