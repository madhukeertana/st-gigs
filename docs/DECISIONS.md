# Architectural & Product Decisions

1. **Fail-Closed Scam Detection**: Any gig hitting a `HIGH` severity rule (upfront fee, off-platform WhatsApp/UPI, Aadhaar/OTP harvest) or `riskScore >= 45` is held in `FLAGGED` status and never shown to students until an admin manually reviews it.
2. **Mock Payment & Payout Default**: `PAYMENT_PROVIDER=mock` and `PAYOUT_PROVIDER=mock` ensure zero real money moves during the hackathon while keeping the full `PayoutProvider` interface, transactional outbox, and idempotency keys ready for Razorpay Test Mode.
3. **Zero PII Leak Until Hired**: Public student profiles hide email/phone by default. Employer applicant views omit student email until the application reaches `HIRED`.
4. **Demo Store Fallback on Web**: Because the hackathon environment may preview the Next.js UI standalone without Docker/Postgres running, `apps/web` includes an interactive client store powered by the exact same `@st-gigs/shared` state machine, match scorer, and scam detector so the full north-star flow is always demoable.
5. **Strict Environment Validation**: API and worker fail fast at startup if required secrets or `FIELD_ENCRYPTION_KEY` (64 hex chars) are missing or malformed.
6. **Quiz Results Are a Weak Signal (max 10%)**: The Skill Discovery Quiz is a starting point, never a label. Its Match Score influence drops to 0% once a student completes 2 real gigs in that skill.
7. **Starter Gigs Are Paid or st.-Owned Practice Only**: Employers may never use unpaid assessments to extract free real work. Scam detection flags phrases like "free trial task" or "unpaid sample".
8. **Continuous Skill Score Formula**: Pure function `computeSkillScoreUpdate` weights rubric (50%), review (30%), on-time (10%), and revisions (10%) with a decaying K-factor (0.50 → 0.15) so early scores respond quickly and mature scores stay stable.
9. **Double-Blind Reviews**: Reviews become visible only after both sides submit or 7 days pass, preventing retaliation.
