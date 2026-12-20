import { GigMode, SkillLevel } from './enums.js';

export interface StudentMatchInput {
  skills: ReadonlyArray<{
    skillId: string;
    name: string;
    verified: boolean;
    level: SkillLevel;
  }>;
  completedGigs: number;
  weeklyHours: number;
  city: string;
  remoteOk: boolean;
  preferredMinPayPaise?: number;
}

export interface GigMatchInput {
  requiredSkills: ReadonlyArray<{ skillId: string; name: string }>;
  beginnerFriendly: boolean;
  estimatedHoursPerWeek: number;
  mode: GigMode;
  city?: string | null;
  payPaise: number;
  publishedAt: Date | string;
}

export interface MatchResult {
  score: number; // 0-100
  reasons: string[];
  breakdown: {
    skills: number;
    experience: number;
    availability: number;
    location: number;
    pay: number;
    recency: number;
  };
}

/**
 * Transparent, deterministic Match Score (0–100).
 * Weights: Skills (45), Experience fit (15), Availability (15), Location (10), Pay (10), Recency (5).
 */
export function computeMatchScore(
  student: StudentMatchInput,
  gig: GigMatchInput,
  now: Date = new Date(),
): MatchResult {
  const reasons: string[] = [];

  // 1. Skill overlap (weighted by verified badges & level) — max 45
  let skillsScore = 0;
  const studentSkillMap = new Map(student.skills.map((s) => [s.skillId, s]));
  const totalReq = gig.requiredSkills.length;

  if (totalReq === 0) {
    skillsScore = 30;
    reasons.push('Open to all skills');
  } else {
    let matchedCount = 0;
    let verifiedMatches = 0;
    let weightedSum = 0;

    for (const req of gig.requiredSkills) {
      const owned = studentSkillMap.get(req.skillId);
      if (owned) {
        matchedCount += 1;
        let weight = 0.72; // unverified skill
        if (owned.verified) {
          verifiedMatches += 1;
          weight =
            owned.level === 'PRO'
              ? 1.0
              : owned.level === 'PROVEN'
                ? 0.94
                : 0.88;
        }
        weightedSum += weight;
      }
    }

    skillsScore = Math.round((weightedSum / totalReq) * 45);
    if (matchedCount > 0) {
      reasons.push(
        verifiedMatches > 0
          ? `Matches ${matchedCount}/${totalReq} skills (${verifiedMatches} verified)`
          : `Matches ${matchedCount}/${totalReq} skills`,
      );
    }
  }

  // 2. Experience level fit — max 15
  let experienceScore = 10;
  if (gig.beginnerFriendly) {
    experienceScore = 15;
    reasons.push('Beginner-friendly');
  } else if (student.completedGigs >= 3) {
    experienceScore = 15;
  } else if (student.completedGigs >= 1) {
    experienceScore = 11;
  } else {
    experienceScore = 6;
  }

  // 3. Availability fit — max 15
  let availabilityScore = 15;
  if (student.weeklyHours >= gig.estimatedHoursPerWeek) {
    availabilityScore = 15;
  } else if (student.weeklyHours >= gig.estimatedHoursPerWeek * 0.7) {
    availabilityScore = 10;
  } else {
    availabilityScore = 4;
  }

  // 4. Location / remote — max 10
  let locationScore = 0;
  const studentCity = student.city.trim().toLowerCase();
  const gigCity = (gig.city ?? '').trim().toLowerCase();

  if (gig.mode === 'REMOTE') {
    locationScore = 10;
    reasons.push('Remote');
  } else if (studentCity && gigCity && studentCity === gigCity) {
    locationScore = 10;
    reasons.push(`In ${gig.city}`);
  } else if (gig.mode === 'HYBRID' && student.remoteOk) {
    locationScore = 5;
  } else {
    locationScore = 0;
  }

  // 5. Pay preference — max 10
  let payScore = 10;
  const minPay = student.preferredMinPayPaise ?? 0;
  if (gig.payPaise >= minPay) {
    payScore = 10;
  } else if (gig.payPaise >= minPay * 0.75) {
    payScore = 6;
  } else {
    payScore = 2;
  }

  // 6. Recency — max 5
  const publishedDate =
    typeof gig.publishedAt === 'string'
      ? new Date(gig.publishedAt)
      : gig.publishedAt;
  const ageDays = Math.max(
    0,
    (now.getTime() - publishedDate.getTime()) / (1000 * 60 * 60 * 24),
  );
  const recencyScore =
    ageDays <= 2 ? 5 : ageDays <= 7 ? 4 : ageDays <= 14 ? 2 : 1;

  const rawScore =
    skillsScore +
    experienceScore +
    availabilityScore +
    locationScore +
    payScore +
    recencyScore;
  const score = Math.max(0, Math.min(100, rawScore));

  return {
    score,
    reasons: reasons.slice(0, 4),
    breakdown: {
      skills: skillsScore,
      experience: experienceScore,
      availability: availabilityScore,
      location: locationScore,
      pay: payScore,
      recency: recencyScore,
    },
  };
}
