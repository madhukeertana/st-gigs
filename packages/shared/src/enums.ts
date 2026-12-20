export const ROLES = ['STUDENT', 'EMPLOYER', 'ASSESSOR', 'ADMIN'] as const;
export type Role = (typeof ROLES)[number];

export const ACCOUNT_STATUSES = ['ACTIVE', 'SUSPENDED', 'DELETED'] as const;
export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];

export const VERIFICATION_STATUSES = [
  'PENDING_VERIFICATION',
  'VERIFIED',
  'REJECTED',
  'SUSPENDED',
] as const;
export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number];

export const SKILL_LEVELS = ['NONE', 'STARTER', 'PROVEN', 'PRO'] as const;
export type SkillLevel = (typeof SKILL_LEVELS)[number];

export const SKILL_SOURCES = [
  'SELF_IDENTIFIED',
  'QUIZ',
  'CHALLENGE',
  'STARTER_GIG',
  'GIG_HISTORY',
] as const;
export type SkillSource = (typeof SKILL_SOURCES)[number];

export const STARTER_ATTEMPT_STATUSES = [
  'IN_PROGRESS',
  'SUBMITTED',
  'PASSED',
  'NOT_YET',
] as const;
export type StarterAttemptStatus = (typeof STARTER_ATTEMPT_STATUSES)[number];

export const TEAM_MODES = [
  'NONE',
  'EMPLOYER_ASSEMBLED',
  'STUDENT_FORMED',
  'BOTH',
] as const;
export type TeamMode = (typeof TEAM_MODES)[number];

export const TEAM_STATUSES = [
  'FORMING',
  'CONFIRMED',
  'ACTIVE',
  'COMPLETED',
  'DISBANDED',
] as const;
export type TeamStatus = (typeof TEAM_STATUSES)[number];

export const GIG_MODES = ['REMOTE', 'ONSITE', 'HYBRID'] as const;
export type GigMode = (typeof GIG_MODES)[number];

export const GIG_STATUSES = [
  'DRAFT',
  'PENDING_REVIEW',
  'FLAGGED',
  'PUBLISHED',
  'CLOSED',
] as const;
export type GigStatus = (typeof GIG_STATUSES)[number];

export const ESCROW_STATUSES = [
  'UNFUNDED',
  'PENDING',
  'FUNDED',
  'RELEASED',
  'REFUNDED',
] as const;
export type EscrowStatus = (typeof ESCROW_STATUSES)[number];

export const APPLICATION_STATUSES = [
  'APPLIED',
  'VIEWED',
  'SHORTLISTED',
  'INTERVIEW',
  'HIRED',
  'WORK_SUBMITTED',
  'REVISION_REQUESTED',
  'APPROVED',
  'PAYMENT_PROCESSING',
  'PAID',
  'REJECTED',
  'WITHDRAWN',
  'DISPUTED',
] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

export const PAYOUT_STATUSES = [
  'PENDING',
  'PROCESSING',
  'PAID',
  'FAILED',
  'REFUNDED',
] as const;
export type PayoutStatus = (typeof PAYOUT_STATUSES)[number];

export const REPORT_TARGET_TYPES = ['GIG', 'EMPLOYER', 'STUDENT'] as const;
export type ReportTargetType = (typeof REPORT_TARGET_TYPES)[number];

export const REPORT_STATUSES = ['OPEN', 'REVIEWED', 'RESOLVED', 'DISMISSED'] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export const GIG_CATEGORIES = [
  'Design',
  'Content Writing',
  'Video Editing',
  'Social Media',
  'Web Dev',
  'Data Entry',
  'Campus Ambassador',
  'Event Volunteering',
  'Translation',
  'Photography',
] as const;
export type GigCategory = (typeof GIG_CATEGORIES)[number];

export const REJECTION_TEMPLATES = [
  'We received many strong applications and chose someone whose past work closely matched this brief.',
  'The role requires more weekly availability than indicated in your application.',
  'We moved forward with a local candidate for this on-site/hybrid gig.',
  'This specific gig was paused or filled early. We encourage you to apply to our next listing!',
] as const;

export const RATING_TAGS_EMPLOYER = [
  'Clear brief',
  'Paid on time',
  'Great communication',
  'Flexible deadline',
  'Would work again',
] as const;

export const RATING_TAGS_STUDENT = [
  'On-time delivery',
  'High quality',
  'Responsive',
  'Followed brief',
  'Creative approach',
] as const;

export const ALLOWED_UPLOAD_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/webp',
  'application/pdf',
] as const;

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_REVISION_ROUNDS = 2;
export const MAX_SCREENING_QUESTIONS = 3;
export const MAX_STUDENT_SKILLS = 8;
export const FIRST_500_MAX_PAISE = 1000 * 100; // ₹1,000 cap for beginner rail (highlights ₹500+)
export const AUTO_APPROVE_DEFAULT_HOURS = 72;

export const COMMON_PASSWORDS = new Set([
  'password123',
  'password1234',
  '1234567890',
  '123456789012',
  'qwerty12345',
  'letmein1234',
  'welcome1234',
  'admin123456',
  'iloveyou123',
  'student1234',
]);

export const formatINR = (paise: number): string => {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: rupees % 1 === 0 ? 0 : 2,
  }).format(rupees);
};

export const COLLEGE_EMAIL_PATTERNS = [
  /\.ac\.in$/i,
  /\.edu\.in$/i,
  /\.edu$/i,
  /\.ac\.[a-z]{2}$/i,
];

export const isCollegeEmail = (email: string): boolean => {
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  return COLLEGE_EMAIL_PATTERNS.some((re) => re.test(domain));
};
