# st. GIGS — Trusted Student Earning Platform

> Challenge 02 · st. Product Hackathon 2026

**st. GIGS** turns Student Tribe's gig listings into a trusted earning platform where students discover skill-matched opportunities, earn verified badges without a resume, track every status in real time, and see their escrow-secured payout through to the end.

## Architecture

```mermaid
flowchart LR
  Web["Next.js 15 (apps/web)"] -->|"REST + SSE + Cookies"| API["NestJS 10 (apps/api)"]
  API --> PG[("PostgreSQL 16")]
  API --> Redis[("Redis 7")]
  API --> S3[("MinIO / S3")]
  API -->|"Transactional Outbox"| Worker["BullMQ Worker (apps/worker)"]
  Worker --> PG
  Worker --> Redis
  Worker --> Mail["Mailpit SMTP"]
  Shared["@st-gigs/shared"] -.-> Web
  Shared -.-> API
  Shared -.-> Worker
```

## Application State Machine

```mermaid
stateDiagram-v2
  [*] --> APPLIED
  APPLIED --> VIEWED
  APPLIED --> SHORTLISTED
  APPLIED --> REJECTED
  APPLIED --> WITHDRAWN
  VIEWED --> SHORTLISTED
  VIEWED --> INTERVIEW
  SHORTLISTED --> INTERVIEW
  SHORTLISTED --> HIRED
  INTERVIEW --> HIRED
  HIRED --> WORK_SUBMITTED
  WORK_SUBMITTED --> REVISION_REQUESTED
  REVISION_REQUESTED --> WORK_SUBMITTED
  WORK_SUBMITTED --> APPROVED
  WORK_SUBMITTED --> DISPUTED
  APPROVED --> PAYMENT_PROCESSING
  PAYMENT_PROCESSING --> PAID
  DISPUTED --> APPROVED
  DISPUTED --> REJECTED
```

## Quick Start

```bash
cp .env.example .env
docker compose up --build
pnpm db:migrate
pnpm db:seed
```

- Web App: `http://localhost:3000`
- API + Swagger: `http://localhost:4000/api/docs`
- Mailpit UI: `http://localhost:8025`
- MinIO Console: `http://localhost:9001`

### Demo Accounts
Demo passwords come from `SEED_DEMO_PASSWORD` in `.env` (never hard-coded in source):
- `student@demo.st` — fresh first-year student (north-star persona)
- `pro.student@demo.st` — experienced student with verified badges
- `employer@demo.st` — verified employer (BrewCraft Café)
- `admin@demo.st` — Trust & Safety administrator

## Security Measures
- **Auth**: argon2id (`memoryCost >= 19 MiB`, `timeCost: 2`), common-password check, 15m JWT access + rotating 7d refresh token families with reuse detection, `httpOnly` + `SameSite=Lax` cookies (`__Host-` prefix in prod), 6-digit hashed OTPs with 5-attempt cap.
- **Authorization**: Single reusable `can(user, action, resource)` policy layer enforcing RBAC + object-level ownership checks (prevents IDOR across applications, gigs, and submissions).
- **Input/Output**: Shared Zod schemas in `@st-gigs/shared`, strict env validation at boot, parameterized Prisma queries, global exception filter with correlation IDs (no stack traces leaked).
- **HTTP Hardening**: Helmet CSP, explicit CORS allowlist, Redis-backed rate limiting, 1 MB body limit.
- **Payments & Webhooks**: Server-side amount authority in integer paise, HMAC-SHA256 verification using `crypto.timingSafeEqual`, idempotent `WebhookEvent` tracking, transactional `OutboxEvent` relay.
- **Data Protection**: AES-256-GCM field encryption for GSTIN (`FIELD_ENCRYPTION_KEY`), PII redaction in pino logs, PII minimization (emails hidden until hired), immutable `AuditLog`.

## Scripts
```bash
pnpm build       # Build shared, api, worker, web
pnpm test        # Run Vitest unit tests (policy, state machine, match score, scam rules, webhooks)
pnpm typecheck   # Strict TypeScript check across all packages
pnpm test:e2e    # Run Playwright north-star flow
```
