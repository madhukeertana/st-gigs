import { SkillLevel } from './enums.js';

export interface SkillScoreInput {
  oldScore: number;
  gigsCount: number; // count BEFORE this gig
  rubricAvg: number; // 1–5 scale
  reviewStars: number; // 1–5 scale (neutral = 3.5 if auto-approved/blind)
  onTime: boolean;
  daysLate?: number;
  revisions: number; // 0, 1, 2
  payPaise: number;
  kInitial?: number;
  kMin?: number;
}

export interface SkillScoreResult {
  newScore: number;
  delta: number;
  gigScore: number;
  kFactor: number;
  payMultiplier: number;
  level: SkillLevel;
  confidence: number;
  factors: string[];
}

/**
 * Pure, explainable Skill Score update function.
 * Inputs per gig:
 * - Rubric average (50%)
 * - Customer review (30%)
 * - On-time delivery (10%)
 * - Revision rounds (10%)
 * K decays linearly from 0.50 (1st gig) to 0.15 (10th+ gig).
 */
export function computeSkillScoreUpdate(input: SkillScoreInput): SkillScoreResult {
  const kInitial = input.kInitial ?? 0.5;
  const kMin = input.kMin ?? 0.15;

  const rubricPct = Math.max(0, Math.min(100, (input.rubricAvg / 5) * 100));
  const reviewPct = Math.max(0, Math.min(100, (input.reviewStars / 5) * 100));
  const onTimePct = input.onTime ? 100 : Math.max(0, 60 - (input.daysLate ?? 1) * 15);
  const revisionPct = input.revisions === 0 ? 100 : input.revisions === 1 ? 70 : 40;

  const gigScore = Math.round(
    rubricPct * 0.5 + reviewPct * 0.3 + onTimePct * 0.1 + revisionPct * 0.1,
  );

  // Pay tier multiplier (slightly rewards larger, higher-trust gigs)
  const payMultiplier =
    input.payPaise >= 1500_00 ? 1.4 : input.payPaise >= 800_00 ? 1.2 : 1.0;

  const progress = Math.min(1, input.gigsCount / 9); // 0 at gig 0, 1 at gig 9+
  const baseK = kInitial - (kInitial - kMin) * progress;
  const kFactor = Math.min(0.65, Number((baseK * payMultiplier).toFixed(3)));

  const rawNext = input.oldScore + kFactor * (gigScore - input.oldScore);
  const newScore = Math.max(0, Math.min(100, Math.round(rawNext)));
  const delta = newScore - input.oldScore;
  const nextGigsCount = input.gigsCount + 1;

  const level = computeSkillLevel(newScore, nextGigsCount, input.reviewStars);
  const confidence = Number(Math.min(1, nextGigsCount / 8).toFixed(2));

  const factors: string[] = [];
  if (input.rubricAvg >= 4) factors.push('strong rubric score');
  else if (input.rubricAvg < 3) factors.push('rubric needs polish');
  if (input.reviewStars >= 4.5) factors.push(`${input.reviewStars}★ review`);
  if (input.onTime) factors.push('on time');
  else factors.push('late delivery');
  if (input.revisions === 0) factors.push('zero revisions');

  return {
    newScore,
    delta,
    gigScore,
    kFactor,
    payMultiplier,
    level,
    confidence,
    factors,
  };
}

export function computeSkillLevel(
  score: number,
  gigsCount: number,
  avgReview = 4.3,
): SkillLevel {
  if (score >= 75 && gigsCount >= 8 && avgReview >= 4.3) return 'PRO';
  if (score >= 45 && gigsCount >= 3) return 'PROVEN';
  if (score > 0 || gigsCount >= 1) return 'STARTER';
  return 'NONE';
}
