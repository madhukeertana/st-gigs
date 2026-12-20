import { ApplicationStatus, Role } from './enums.js';

export const APPLICATION_TRANSITIONS: Record<
  ApplicationStatus,
  readonly ApplicationStatus[]
> = {
  APPLIED: ['VIEWED', 'SHORTLISTED', 'REJECTED', 'WITHDRAWN'],
  VIEWED: ['SHORTLISTED', 'INTERVIEW', 'REJECTED', 'WITHDRAWN'],
  SHORTLISTED: ['INTERVIEW', 'HIRED', 'REJECTED', 'WITHDRAWN'],
  INTERVIEW: ['HIRED', 'REJECTED', 'WITHDRAWN'],
  HIRED: ['WORK_SUBMITTED', 'WITHDRAWN', 'DISPUTED'],
  WORK_SUBMITTED: ['APPROVED', 'REVISION_REQUESTED', 'DISPUTED'],
  REVISION_REQUESTED: ['WORK_SUBMITTED', 'WITHDRAWN', 'DISPUTED'],
  APPROVED: ['PAYMENT_PROCESSING', 'DISPUTED'],
  PAYMENT_PROCESSING: ['PAID', 'DISPUTED'],
  PAID: [],
  REJECTED: [],
  WITHDRAWN: [],
  DISPUTED: ['APPROVED', 'PAYMENT_PROCESSING', 'REJECTED'],
};

/** Roles permitted to trigger a specific target transition. */
export const TRANSITION_ROLES: Partial<
  Record<ApplicationStatus, readonly Role[]>
> = {
  VIEWED: ['EMPLOYER', 'ADMIN'],
  SHORTLISTED: ['EMPLOYER', 'ADMIN'],
  INTERVIEW: ['EMPLOYER', 'ADMIN'],
  HIRED: ['EMPLOYER', 'ADMIN'],
  WORK_SUBMITTED: ['STUDENT'],
  REVISION_REQUESTED: ['EMPLOYER', 'ADMIN'],
  APPROVED: ['EMPLOYER', 'ADMIN'],
  PAYMENT_PROCESSING: ['ADMIN'], // system/worker also allowed
  PAID: ['ADMIN'], // system/worker also allowed
  REJECTED: ['EMPLOYER', 'ADMIN'],
  WITHDRAWN: ['STUDENT'],
  DISPUTED: ['STUDENT', 'EMPLOYER', 'ADMIN'],
};

export interface TransitionCheckResult {
  allowed: boolean;
  reason?: string;
}

export function canTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
  actorRole: Role | 'SYSTEM',
): TransitionCheckResult {
  const allowedTargets = APPLICATION_TRANSITIONS[from];
  if (!allowedTargets || !allowedTargets.includes(to)) {
    return {
      allowed: false,
      reason: `Illegal status transition from ${from} to ${to}`,
    };
  }

  if (actorRole === 'SYSTEM') {
    return { allowed: true };
  }

  const permittedRoles = TRANSITION_ROLES[to];
  if (permittedRoles && !permittedRoles.includes(actorRole)) {
    return {
      allowed: false,
      reason: `Role ${actorRole} cannot transition an application to ${to}`,
    };
  }

  return { allowed: true };
}

export class InvalidStateTransitionError extends Error {
  public readonly statusCode = 409;
  constructor(
    public readonly from: ApplicationStatus,
    public readonly to: ApplicationStatus,
    reason?: string,
  ) {
    super(reason ?? `Illegal status transition from ${from} to ${to}`);
    this.name = 'InvalidStateTransitionError';
  }
}

export function assertTransition(
  from: ApplicationStatus,
  to: ApplicationStatus,
  actorRole: Role | 'SYSTEM',
): void {
  const check = canTransition(from, to, actorRole);
  if (!check.allowed) {
    throw new InvalidStateTransitionError(from, to, check.reason);
  }
}

export const APPLICATION_TAB_GROUPS = {
  ACTIVE: ['APPLIED', 'VIEWED', 'SHORTLISTED', 'INTERVIEW', 'HIRED'] as const,
  IN_REVIEW: ['WORK_SUBMITTED', 'REVISION_REQUESTED', 'APPROVED', 'PAYMENT_PROCESSING'] as const,
  COMPLETED: ['PAID'] as const,
  CLOSED: ['REJECTED', 'WITHDRAWN', 'DISPUTED'] as const,
};

export const STATUS_LABELS: Record<ApplicationStatus, string> = {
  APPLIED: 'Applied',
  VIEWED: 'Viewed by employer',
  SHORTLISTED: 'Shortlisted',
  INTERVIEW: 'Interview',
  HIRED: 'Hired — in progress',
  WORK_SUBMITTED: 'Work submitted',
  REVISION_REQUESTED: 'Revision requested',
  APPROVED: 'Work approved',
  PAYMENT_PROCESSING: 'Payment processing',
  PAID: 'Paid',
  REJECTED: 'Not selected',
  WITHDRAWN: 'Withdrawn',
  DISPUTED: 'Under dispute review',
};

export function getNextActionHint(
  status: ApplicationStatus,
  deadlineLabel?: string,
): string {
  switch (status) {
    case 'APPLIED':
      return 'Waiting for the employer to view your application.';
    case 'VIEWED':
      return 'The employer has viewed your profile. Stay tuned!';
    case 'SHORTLISTED':
      return 'Great match! Keep an eye on notifications for the hire confirmation.';
    case 'INTERVIEW':
      return 'Prepare for a quick chat with the employer.';
    case 'HIRED':
      return deadlineLabel
        ? `Submit your work by ${deadlineLabel}.`
        : 'Start working and submit your deliverables before the deadline.';
    case 'WORK_SUBMITTED':
      return 'Employer has 72 hrs to review (auto-approved if no response).';
    case 'REVISION_REQUESTED':
      return 'Review the feedback and upload your updated deliverable.';
    case 'APPROVED':
      return 'Awesome work! Your payout is being queued.';
    case 'PAYMENT_PROCESSING':
      return 'Payout initiated. Funds usually arrive within seconds.';
    case 'PAID':
      return 'Completed! Rate the employer to help fellow students.';
    case 'REJECTED':
      return 'Keep going — explore more gigs in the First ₹500 rail.';
    case 'WITHDRAWN':
      return 'You withdrew this application.';
    case 'DISPUTED':
      return 'Our trust & safety team is reviewing this dispute.';
  }
}
