# Product Submission — st. GIGS

## Problem Definition
Students face three core blockers on typical gig boards:
1. **Low trust & scam risk** — fake "registration fee" tasks, off-platform WhatsApp/UPI requests, and unpaid work.
2. **Cold-start bias** — first-year students with zero resume struggle to prove they can deliver.
3. **Zero status clarity** — applying feels like sending a message into a black hole.

## User Journey (Phase 2 Loop)
A fresh first-year student (`ananya.student@demo.st`) signs in at `/login` → takes the 4-minute **Skill Discovery Quiz** (`/skill-quiz`) → proves a skill in a paid or st.-owned **Starter Gig** (`/starter-gigs`) evaluated by an **Assessor** (`/assess`) → unlocks verified gigs on Discover → applies → completes work → employer evaluates & pays → **Skill Score** updates continuously → reviews publish double-blind → student levels up (`Starter → Proven → Pro`).

## Why This Solution
- **Proof over resume**: 10-minute skill micro-challenges let beginners stand out objectively.
- **Escrow + Auto-Approval**: Employers fund escrow before publishing; 72-hour auto-approval protects students from ghosting.
- **Automated Scam Detection**: Rule-based scanner blocks upfront fee, WhatsApp/UPI-only, and sensitive ID harvesting gigs before students ever see them.

## How It Improves Student Tribe
Turns static gig listings into a safe, repeatable earning loop with measurable trust metrics (employer trust score, payment-on-time %, verified skill badges).

## Why Students Would Use It
Clear ₹ pay upfront, transparent Match Score ("Matches 2/2 skills · Remote · Beginner-friendly"), real-time status timeline, and zero fear of scams or unpaid work.

## What We'd Build Next
- Live RazorpayX payouts + automated TDS/receipt PDF generation
- Team Gigs with signed invite links and 100% validated payout splits
- `pgvector` semantic matching + opt-in AI pitch assistant grounded strictly in student profile facts
- ClamAV virus scanning on S3 uploads
