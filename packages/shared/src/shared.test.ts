import { describe, expect, it } from 'vitest';
import {
  assertTransition,
  can,
  canTransition,
  computeMatchScore,
  computeSkillScoreUpdate,
  InvalidStateTransitionError,
  RUBRIC_TEMPLATES,
  scanGigForScam,
  scoreRubric,
  scoreSkillQuiz,
} from './index.js';
import {
  computeWebhookSignature,
  verifyWebhookSignature,
} from './server.js';

describe('Policy layer (can)', () => {
  const studentA = { id: 'stu-a', role: 'STUDENT' as const };
  const studentB = { id: 'stu-b', role: 'STUDENT' as const };
  const empA = { id: 'emp-a', role: 'EMPLOYER' as const };
  const empB = { id: 'emp-b', role: 'EMPLOYER' as const };
  const admin = { id: 'adm-1', role: 'ADMIN' as const };

  it('prevents IDOR on student applications', () => {
    expect(can(studentA, 'application:read', { studentId: 'stu-a', employerId: 'emp-a' })).toBe(true);
    expect(can(studentB, 'application:read', { studentId: 'stu-a', employerId: 'emp-a' })).toBe(false);
    expect(can(studentB, 'application:submit_work', { studentId: 'stu-a' })).toBe(false);
  });

  it('prevents employers from viewing applicants on other employers gigs', () => {
    expect(can(empA, 'gig:view_applicants', { employerId: 'emp-a' })).toBe(true);
    expect(can(empB, 'gig:view_applicants', { employerId: 'emp-a' })).toBe(false);
    expect(can(empB, 'application:read', { studentId: 'stu-a', employerId: 'emp-a' })).toBe(false);
  });

  it('blocks unverified employers from publishing gigs', () => {
    expect(can(empA, 'gig:publish', { employerId: 'emp-a', employerVerified: false })).toBe(false);
    expect(can(empA, 'gig:publish', { employerId: 'emp-a', employerVerified: true })).toBe(true);
  });

  it('restricts admin actions to ADMIN role', () => {
    expect(can(studentA, 'admin:verify_employer')).toBe(false);
    expect(can(empA, 'admin:moderate')).toBe(false);
    expect(can(admin, 'admin:resolve_dispute')).toBe(true);
  });
});

describe('Application state machine', () => {
  it('allows valid north-star flow transitions', () => {
    expect(canTransition('APPLIED', 'SHORTLISTED', 'EMPLOYER').allowed).toBe(true);
    expect(canTransition('SHORTLISTED', 'HIRED', 'EMPLOYER').allowed).toBe(true);
    expect(canTransition('HIRED', 'WORK_SUBMITTED', 'STUDENT').allowed).toBe(true);
    expect(canTransition('WORK_SUBMITTED', 'APPROVED', 'EMPLOYER').allowed).toBe(true);
    expect(canTransition('APPROVED', 'PAYMENT_PROCESSING', 'SYSTEM').allowed).toBe(true);
    expect(canTransition('PAYMENT_PROCESSING', 'PAID', 'SYSTEM').allowed).toBe(true);
  });

  it('rejects illegal jumps with 409 error', () => {
    expect(canTransition('APPLIED', 'PAID', 'EMPLOYER').allowed).toBe(false);
    expect(() => assertTransition('APPLIED', 'PAID', 'EMPLOYER')).toThrow(
      InvalidStateTransitionError,
    );
  });

  it('prevents students from approving or shortlisting themselves', () => {
    expect(canTransition('APPLIED', 'SHORTLISTED', 'STUDENT').allowed).toBe(false);
    expect(canTransition('WORK_SUBMITTED', 'APPROVED', 'STUDENT').allowed).toBe(false);
  });

  it('prevents employers from withdrawing student applications', () => {
    expect(canTransition('APPLIED', 'WITHDRAWN', 'EMPLOYER').allowed).toBe(false);
    expect(canTransition('APPLIED', 'WITHDRAWN', 'STUDENT').allowed).toBe(true);
  });
});

describe('Match scoring', () => {
  it('scores verified skill match + remote + beginner-friendly higher', () => {
    const now = new Date('2026-12-20T00:00:00Z');
    const gig = {
      requiredSkills: [
        { skillId: 'sk-write', name: 'Content Writing' },
        { skillId: 'sk-social', name: 'Social Media' },
      ],
      beginnerFriendly: true,
      estimatedHoursPerWeek: 4,
      mode: 'REMOTE' as const,
      city: 'Hyderabad',
      payPaise: 500_00,
      publishedAt: now,
    };

    const verifiedStudent = computeMatchScore(
      {
        skills: [
          { skillId: 'sk-write', name: 'Content Writing', verified: true, level: 'PROVEN' },
          { skillId: 'sk-social', name: 'Social Media', verified: true, level: 'STARTER' },
        ],
        completedGigs: 0,
        weeklyHours: 8,
        city: 'Hyderabad',
        remoteOk: true,
      },
      gig,
      now,
    );

    const noSkillStudent = computeMatchScore(
      {
        skills: [],
        completedGigs: 0,
        weeklyHours: 2,
        city: 'Mumbai',
        remoteOk: true,
      },
      gig,
      now,
    );

    expect(verifiedStudent.score).toBeGreaterThan(85);
    expect(verifiedStudent.score).toBeGreaterThan(noSkillStudent.score);
    expect(verifiedStudent.reasons).toContain('Beginner-friendly');
    expect(verifiedStudent.reasons).toContain('Remote');
    expect(verifiedStudent.reasons.some((r) => r.includes('verified'))).toBe(true);
  });
});

describe('Scam detector', () => {
  it('flags upfront registration fee scams', () => {
    const res = scanGigForScam({
      title: 'Easy Work From Home Data Entry',
      description: 'Pay ₹499 registration fee first to start earning daily payouts.',
      payPaise: 5000_00,
    });
    expect(res.flagged).toBe(true);
    expect(res.hits.some((h) => h.code === 'UPFRONT_FEE')).toBe(true);
  });

  it('flags off-platform WhatsApp/UPI scams', () => {
    const res = scanGigForScam({
      title: 'Reel Promotion Gig',
      description: 'Skip the platform and WhatsApp only for UPI-only payout.',
      payPaise: 1000_00,
    });
    expect(res.flagged).toBe(true);
    expect(res.hits.some((h) => h.code === 'OFF_PLATFORM_PAYMENT')).toBe(true);
  });

  it('flags Aadhaar/OTP harvesting scams', () => {
    const res = scanGigForScam({
      title: 'Campus Verification Intern',
      description: 'Send your Aadhaar and share OTP for KYC fee activation.',
      payPaise: 1500_00,
    });
    expect(res.flagged).toBe(true);
    expect(res.hits.some((h) => h.code === 'SENSITIVE_ID_HARVEST')).toBe(true);
  });

  it('passes legitimate First ₹500 café gig', () => {
    const res = scanGigForScam({
      title: 'Write 3 Instagram Captions for BrewCraft Café',
      description:
        'We need 3 fun, engaging captions for our new cold brew launch in Jubilee Hills, Hyderabad. Include hashtag ideas.',
      payPaise: 500_00,
      estimatedHours: 2,
    });
    expect(res.flagged).toBe(false);
    expect(res.riskScore).toBe(0);
  });
});

describe('Webhook HMAC-SHA256 verification', () => {
  const secret = 'test-webhook-secret-12345';
  const payload = JSON.stringify({ event: 'order.paid', id: 'evt_123' });

  it('accepts valid signatures', () => {
    const sig = computeWebhookSignature(payload, secret);
    expect(verifyWebhookSignature(payload, sig, secret)).toBe(true);
  });

  it('rejects tampered payloads and wrong secrets', () => {
    const sig = computeWebhookSignature(payload, secret);
    expect(verifyWebhookSignature(payload + ' ', sig, secret)).toBe(false);
    expect(verifyWebhookSignature(payload, sig, 'wrong-secret')).toBe(false);
    expect(verifyWebhookSignature(payload, undefined, secret)).toBe(false);
    expect(verifyWebhookSignature(payload, 'deadbeef', secret)).toBe(false);
  });
});

describe('Phase 2: Skill Score, Quiz, Rubrics, Unpaid Assessment Scam Rule', () => {
  it('computes explainable skill score updates with decaying K', () => {
    const first = computeSkillScoreUpdate({
      oldScore: 30,
      gigsCount: 0,
      rubricAvg: 4.5,
      reviewStars: 5,
      onTime: true,
      revisions: 0,
      payPaise: 500_00,
    });
    const tenth = computeSkillScoreUpdate({
      oldScore: 30,
      gigsCount: 9,
      rubricAvg: 4.5,
      reviewStars: 5,
      onTime: true,
      revisions: 0,
      payPaise: 500_00,
    });
    expect(first.newScore).toBeGreaterThan(30);
    expect(first.delta).toBeGreaterThan(tenth.delta);
    expect(first.factors).toContain('on time');
  });

  it('scores skill discovery quiz and separates beginner vs experienced tracks', () => {
    const beginner = scoreSkillQuiz({ q1: 'a', q2: 'a', q3: 'no' });
    expect(beginner.track).toBe('beginner');
    expect(beginner.recommendations[0]?.slug).toBe('instagram-captions');

    const exp = scoreSkillQuiz({ q1: 'b', q3: 'yes-social', q5: '4' });
    expect(exp.track).toBe('experienced');
  });

  it('scores rubric weights accurately', () => {
    const tpl = RUBRIC_TEMPLATES['instagram-captions']!;
    const pct = scoreRubric(tpl.criteria, {
      hook: 5,
      voice: 4,
      clarity: 4,
      cta: 5,
      format: 5,
    });
    expect(pct).toBeGreaterThan(80);
  });

  it('flags employer unpaid free trial task scams', () => {
    const res = scanGigForScam({
      title: 'Social Media Intern Hiring',
      description: 'Complete a free trial task / unpaid sample before we decide.',
      payPaise: 2000_00,
    });
    expect(res.flagged).toBe(true);
    expect(res.hits.some((h) => h.code === 'UNPAID_ASSESSMENT')).toBe(true);
  });
});
