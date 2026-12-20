export interface ScamRuleHit {
  code: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  message: string;
}

export interface ScamScanResult {
  flagged: boolean;
  riskScore: number; // 0-100
  hits: ScamRuleHit[];
}

export interface ScamScanInput {
  title: string;
  description: string;
  payPaise: number;
  deliverables?: readonly string[];
  estimatedHours?: number;
}

interface RuleDef {
  code: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  weight: number;
  pattern: RegExp;
  message: string;
}

const SCAM_RULES: readonly RuleDef[] = [
  {
    code: 'UPFRONT_FEE',
    severity: 'HIGH',
    weight: 60,
    pattern:
      /\b(registration fee|security deposit|pay to apply|joining fee|refundable deposit|processing fee|training fee|pay ₹\s*\d+\s*(first|upfront|to start))\b/i,
    message: 'Asks students to pay an upfront fee or deposit.',
  },
  {
    code: 'OFF_PLATFORM_PAYMENT',
    severity: 'HIGH',
    weight: 50,
    pattern:
      /\b(whatsapp\s*(only|me|number)|dm on telegram|telegram only|upi[- ]only|pay directly on (gpay|phonepe|paytm)|skip the platform|outside the app)\b/i,
    message: 'Attempts to move communication or payment off-platform.',
  },
  {
    code: 'SENSITIVE_ID_HARVEST',
    severity: 'HIGH',
    weight: 55,
    pattern:
      /\b(send (your )?(aadhaar|aadhar|pan card|bank otp|cvv|atm pin|debit card)|share otp|kyc fee)\b/i,
    message: 'Requests sensitive personal identity documents or OTPs.',
  },
  {
    code: 'UNREALISTIC_PAY',
    severity: 'MEDIUM',
    weight: 35,
    pattern:
      /\b(earn ₹?\s*[1-9]\d{4,}\s*(per day|daily|a day)|guaranteed (income|profit)|get rich quick|easy money no skill|copy[- ]paste.*₹?\s*[5-9]\d{3,})\b/i,
    message: 'Promises unrealistic earnings for minimal effort.',
  },
  {
    code: 'CRYPTO_OR_MLM',
    severity: 'MEDIUM',
    weight: 40,
    pattern:
      /\b(recruit \d+ friends|downline|network marketing|mlm|ponzi|double your money|crypto investment)\b/i,
    message: 'Resembles MLM, recruitment pyramid, or investment scheme.',
  },
  {
    code: 'UNPAID_ASSESSMENT',
    severity: 'HIGH',
    weight: 55,
    pattern:
      /\b(free trial task|unpaid sample|unpaid test task|free sample work|unpaid assignment|work for exposure)\b/i,
    message: 'Employers cannot request free trial tasks or unpaid sample work as an assessment.',
  },
];

/**
 * Deterministic rule-based scam detector run on gig publish (in worker + API guard).
 * Any HIGH hit or total riskScore >= 45 flags the gig for admin review.
 */
export function scanGigForScam(input: ScamScanInput): ScamScanResult {
  const haystack = [
    input.title,
    input.description,
    ...(input.deliverables ?? []),
  ].join('\n');

  const hits: ScamRuleHit[] = [];
  let riskScore = 0;

  for (const rule of SCAM_RULES) {
    if (rule.pattern.test(haystack)) {
      hits.push({
        code: rule.code,
        severity: rule.severity,
        message: rule.message,
      });
      riskScore += rule.weight;
    }
  }

  // Heuristic: absurdly high pay for very tiny effort (e.g. > ₹15,000 for <= 2 hours)
  if (
    typeof input.estimatedHours === 'number' &&
    input.estimatedHours > 0 &&
    input.estimatedHours <= 2 &&
    input.payPaise >= 15000 * 100
  ) {
    hits.push({
      code: 'HIGH_PAY_LOW_EFFORT',
      severity: 'MEDIUM',
      message: 'Unusually high payout relative to stated effort.',
    });
    riskScore += 35;
  }

  riskScore = Math.min(100, riskScore);
  const flagged =
    riskScore >= 45 || hits.some((h) => h.severity === 'HIGH');

  return { flagged, riskScore, hits };
}
