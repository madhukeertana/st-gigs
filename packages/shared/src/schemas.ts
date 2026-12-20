import { z } from 'zod';
import {
  ALLOWED_UPLOAD_MIME_TYPES,
  APPLICATION_STATUSES,
  COMMON_PASSWORDS,
  GIG_CATEGORIES,
  GIG_MODES,
  MAX_SCREENING_QUESTIONS,
  MAX_STUDENT_SKILLS,
  MAX_UPLOAD_BYTES,
  REPORT_TARGET_TYPES,
  ROLES,
} from './enums.js';

export const passwordSchema = z
  .string()
  .min(10, 'Password must be at least 10 characters')
  .max(128)
  .refine(
    (pwd) => !COMMON_PASSWORDS.has(pwd.toLowerCase()),
    'This password is too common. Choose a stronger one.',
  );

export const registerSchema = z.object({
  email: z.string().trim().email().max(254).transform((e) => e.toLowerCase()),
  password: passwordSchema,
  role: z.enum(['STUDENT', 'EMPLOYER']),
  name: z.string().trim().min(2).max(100),
});
export type RegisterDto = z.infer<typeof registerSchema>;

export const verifyOtpSchema = z.object({
  email: z.string().trim().email().max(254).transform((e) => e.toLowerCase()),
  code: z.string().trim().regex(/^\d{6}$/, 'OTP must be 6 digits'),
});
export type VerifyOtpDto = z.infer<typeof verifyOtpSchema>;

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((e) => e.toLowerCase()),
  password: z.string().min(1).max(128),
});
export type LoginDto = z.infer<typeof loginSchema>;

export const studentOnboardingSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  college: z.string().trim().min(2).max(150),
  year: z.number().int().min(1).max(6),
  city: z.string().trim().min(2).max(80),
  remoteOk: z.boolean().default(true),
  weeklyHours: z.number().int().min(1).max(60),
  preferredMinPayPaise: z.number().int().min(0).max(500_000_00).optional(),
  bio: z.string().trim().max(500).optional(),
  skillIds: z.array(z.string().min(1)).min(1).max(MAX_STUDENT_SKILLS),
});
export type StudentOnboardingDto = z.infer<typeof studentOnboardingSchema>;

export const employerOnboardingSchema = z.object({
  businessName: z.string().trim().min(2).max(150),
  website: z.string().trim().url().max(300).optional().or(z.literal('')),
  gstin: z
    .string()
    .trim()
    .regex(/^[0-9A-Z]{15}$/, 'GSTIN must be 15 alphanumeric characters')
    .optional()
    .or(z.literal('')),
  description: z.string().trim().max(600).optional(),
  city: z.string().trim().min(2).max(80).optional(),
});
export type EmployerOnboardingDto = z.infer<typeof employerOnboardingSchema>;

export const createGigSchema = z.object({
  title: z.string().trim().min(5).max(120),
  description: z.string().trim().min(20).max(4000),
  category: z.enum(GIG_CATEGORIES),
  payPaise: z.number().int().min(100_00, 'Minimum pay is ₹100').max(10_000_000),
  slots: z.number().int().min(1).max(50).default(1),
  deadline: z.string().datetime(),
  mode: z.enum(GIG_MODES),
  city: z.string().trim().max(80).optional(),
  estimatedHours: z.number().int().min(1).max(100).default(4),
  beginnerFriendly: z.boolean().default(false),
  teamAllowed: z.boolean().default(false),
  deliverables: z.array(z.string().trim().min(2).max(200)).min(1).max(10),
  skillIds: z.array(z.string().min(1)).min(1).max(6),
  screeningQuestions: z
    .array(z.string().trim().min(5).max(300))
    .max(MAX_SCREENING_QUESTIONS)
    .default([]),
});
export type CreateGigDto = z.infer<typeof createGigSchema>;

export const gigQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.enum(GIG_CATEGORIES).optional(),
  skillId: z.string().optional(),
  mode: z.enum(GIG_MODES).optional(),
  city: z.string().trim().max(80).optional(),
  minPayPaise: z.coerce.number().int().min(0).optional(),
  maxPayPaise: z.coerce.number().int().min(0).optional(),
  beginnerFriendly: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  teamAllowed: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  escrowOnly: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  first500: z
    .enum(['true', 'false'])
    .transform((v) => v === 'true')
    .optional(),
  cursor: z.string().optional(),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});
export type GigQueryDto = z.infer<typeof gigQuerySchema>;

export const createApplicationSchema = z.object({
  gigId: z.string().min(1),
  pitch: z.string().trim().min(10, 'Tell the employer briefly why you fit').max(1500),
  availabilityNote: z.string().trim().max(300).optional(),
  answers: z
    .array(
      z.object({
        question: z.string().max(300),
        answer: z.string().trim().min(1).max(1000),
      }),
    )
    .max(MAX_SCREENING_QUESTIONS)
    .default([]),
  portfolioItemIds: z.array(z.string()).max(5).default([]),
  teamId: z.string().optional(),
});
export type CreateApplicationDto = z.infer<typeof createApplicationSchema>;

export const transitionApplicationSchema = z.object({
  toStatus: z.enum(APPLICATION_STATUSES),
  note: z.string().trim().max(1000).optional(),
});
export type TransitionApplicationDto = z.infer<typeof transitionApplicationSchema>;

export const bulkTransitionSchema = z.object({
  applicationIds: z.array(z.string().min(1)).min(1).max(50),
  toStatus: z.enum(['SHORTLISTED', 'REJECTED']),
  note: z.string().trim().max(1000).optional(),
});

export const createSubmissionSchema = z.object({
  note: z.string().trim().min(5).max(2000),
  links: z.array(z.string().trim().url().max(500)).max(5).default([]),
  fileKeys: z.array(z.string().trim().max(300)).max(5).default([]),
});
export type CreateSubmissionDto = z.infer<typeof createSubmissionSchema>;

export const reviewSubmissionSchema = z.object({
  decision: z.enum(['APPROVE', 'REQUEST_REVISION']),
  reviewNote: z.string().trim().min(3).max(1500),
});
export type ReviewSubmissionDto = z.infer<typeof reviewSubmissionSchema>;

export const presignUploadSchema = z.object({
  filename: z.string().trim().min(1).max(200),
  contentType: z.enum(ALLOWED_UPLOAD_MIME_TYPES),
  sizeBytes: z.number().int().min(1).max(MAX_UPLOAD_BYTES),
  purpose: z.enum(['portfolio', 'submission']),
});

export const submitChallengeSchema = z.object({
  answers: z.record(z.string(), z.string().trim().max(1000)),
});
export type SubmitChallengeDto = z.infer<typeof submitChallengeSchema>;

export const createReportSchema = z.object({
  targetType: z.enum(REPORT_TARGET_TYPES),
  targetId: z.string().min(1),
  reason: z.string().trim().min(5).max(200),
  details: z.string().trim().max(1500).optional(),
});

export const createRatingSchema = z.object({
  applicationId: z.string().min(1),
  score: z.number().int().min(1).max(5),
  tags: z.array(z.string().trim().max(40)).max(5).default([]),
  comment: z.string().trim().max(500).optional(),
});

export const adminVerifyEmployerSchema = z.object({
  status: z.enum(['VERIFIED', 'REJECTED', 'SUSPENDED']),
  note: z.string().trim().max(500).optional(),
});

export const adminResolveDisputeSchema = z.object({
  resolution: z.enum(['RELEASE_TO_STUDENT', 'REFUND_EMPLOYER']),
  note: z.string().trim().min(5).max(1000),
});

export const adminUpdateUserRoleSchema = z.object({
  role: z.enum(ROLES),
});

export const createTeamSchema = z.object({
  gigId: z.string().min(1),
  name: z.string().trim().min(2).max(80),
  members: z
    .array(
      z.object({
        email: z.string().email(),
        splitPercent: z.number().int().min(1).max(99),
      }),
    )
    .min(2)
    .max(4)
    .refine(
      (members) => members.reduce((sum, m) => sum + m.splitPercent, 0) === 100,
      'Payout split percentages must total exactly 100%',
    ),
});
