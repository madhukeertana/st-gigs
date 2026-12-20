import crypto from 'node:crypto';
import { PrismaClient } from '@prisma/client';
import { Queue, Worker } from 'bullmq';
import IORedis from 'ioredis';
import pino from 'pino';
import { z } from 'zod';
import { scanGigForScam } from '@st-gigs/shared';

const envSchema = z.object({
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  AUTO_APPROVE_HOURS: z.coerce.number().int().min(1).max(720).default(72),
});

const env = envSchema.parse(process.env);
const logger = pino({
  level: 'info',
  redact: ['*.email', '*.phone', '*.token', '*.password'],
});

const prisma = new PrismaClient();
const connection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });

const payoutQueue = new Queue('payouts', { connection });
const scamQueue = new Queue('scam-scan', { connection });
const notifyQueue = new Queue('notifications', { connection });

// 1. Payout Worker — simulates 5-second delay via mock PayoutProvider then marks PAID
const payoutWorker = new Worker(
  'payouts',
  async (job) => {
    const { applicationId } = job.data as { applicationId: string };
    logger.info({ jobId: job.id, applicationId }, 'Processing payout');

    const payout = await prisma.payout.findFirst({
      where: { applicationId, status: { in: ['PENDING', 'PROCESSING'] } },
    });
    if (!payout) return { skipped: true };

    await prisma.payout.update({
      where: { id: payout.id },
      data: { status: 'PROCESSING' },
    });

    await prisma.application.update({
      where: { id: applicationId },
      data: { status: 'PAYMENT_PROCESSING' },
    });

    // Simulate mock settlement delay (5s)
    await new Promise((r) => setTimeout(r, 5000));

    const providerRef = `pay_mock_${crypto.randomBytes(6).toString('hex')}`;
    await prisma.$transaction([
      prisma.payout.update({
        where: { id: payout.id },
        data: { status: 'PAID', providerRef, paidAt: new Date() },
      }),
      prisma.application.update({
        where: { id: applicationId },
        data: { status: 'PAID' },
      }),
      prisma.applicationEvent.create({
        data: {
          applicationId,
          fromStatus: 'PAYMENT_PROCESSING',
          toStatus: 'PAID',
          note: `Mock payout settled (ref: ${providerRef})`,
        },
      }),
      prisma.notification.create({
        data: {
          userId: payout.recipientId,
          type: 'PAYOUT_PAID',
          title: `₹${payout.amountPaise / 100} paid!`,
          body: `Your payout (ref: ${providerRef}) has been completed.`,
          link: '/earnings',
        },
      }),
    ]);

    await connection.publish(
      `user:${payout.recipientId}:events`,
      JSON.stringify({ type: 'application.status_changed', applicationId, toStatus: 'PAID' }),
    );
    return { paid: true, providerRef };
  },
  { connection, concurrency: 4 },
);

// 2. Scam Scan Worker
const scamWorker = new Worker(
  'scam-scan',
  async (job) => {
    const { gigId } = job.data as { gigId: string };
    const gig = await prisma.gig.findUnique({ where: { id: gigId } });
    if (!gig) return { skipped: true };

    const res = scanGigForScam({
      title: gig.title,
      description: gig.description,
      payPaise: gig.payPaise,
      deliverables: Array.isArray(gig.deliverables) ? (gig.deliverables as string[]) : [],
      estimatedHours: gig.estimatedHours,
    });

    if (res.flagged) {
      await prisma.$transaction([
        prisma.gig.update({ where: { id: gig.id }, data: { status: 'FLAGGED' } }),
        prisma.scamFlag.create({
          data: {
            gigId: gig.id,
            riskScore: res.riskScore,
            hits: res.hits as unknown as object,
          },
        }),
      ]);
      logger.warn({ gigId, riskScore: res.riskScore }, 'Gig flagged by scam detector');
    }
    return res;
  },
  { connection, concurrency: 4 },
);

// 3. Notifications Worker (in-app + email stub for Mailpit)
const notifyWorker = new Worker(
  'notifications',
  async (job) => {
    const data = job.data as { studentId?: string; employerId?: string; toStatus?: string };
    if (data.studentId && data.toStatus) {
      await prisma.notification.create({
        data: {
          userId: data.studentId,
          type: 'APPLICATION_STATUS',
          title: `Application updated: ${data.toStatus}`,
          body: `Your gig application moved to ${data.toStatus}.`,
          link: '/my-gigs',
        },
      });
    }
    return { delivered: true };
  },
  { connection, concurrency: 8 },
);

// Transactional Outbox Relay loop (every 3 seconds)
async function relayOutbox() {
  const events = await prisma.outboxEvent.findMany({
    where: { publishedAt: null },
    orderBy: { createdAt: 'asc' },
    take: 25,
  });

  for (const evt of events) {
    const payload = evt.payload as Record<string, unknown>;
    if (evt.eventType === 'payout.requested') {
      await payoutQueue.add('execute-payout', payload, {
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      });
    } else if (evt.eventType === 'gig.published') {
      await scamQueue.add('scan-gig', payload, { attempts: 3 });
    } else if (evt.eventType === 'application.status_changed') {
      await notifyQueue.add('status-notify', payload, { attempts: 3 });
    }

    await prisma.outboxEvent.update({
      where: { id: evt.id },
      data: { publishedAt: new Date() },
    });
  }
}

// Auto-approval safeguard: auto-approve WORK_SUBMITTED older than AUTO_APPROVE_HOURS
async function runAutoApprove() {
  const cutoff = new Date(Date.now() - env.AUTO_APPROVE_HOURS * 60 * 60 * 1000);
  const overdue = await prisma.application.findMany({
    where: { status: 'WORK_SUBMITTED', submittedAt: { lt: cutoff } },
    include: { gig: true },
    take: 20,
  });

  for (const app of overdue) {
    await prisma.$transaction([
      prisma.application.update({ where: { id: app.id }, data: { status: 'APPROVED' } }),
      prisma.applicationEvent.create({
        data: {
          applicationId: app.id,
          fromStatus: 'WORK_SUBMITTED',
          toStatus: 'APPROVED',
          note: `Auto-approved after ${env.AUTO_APPROVE_HOURS}h with no employer response.`,
        },
      }),
      prisma.payout.upsert({
        where: { idempotencyKey: `payout_${app.id}` },
        update: {},
        create: {
          applicationId: app.id,
          recipientId: app.studentId,
          amountPaise: app.gig.payPaise,
          status: 'PENDING',
          provider: 'mock',
          idempotencyKey: `payout_${app.id}`,
        },
      }),
      prisma.outboxEvent.create({
        data: {
          eventType: 'payout.requested',
          payload: { applicationId: app.id, studentId: app.studentId },
        },
      }),
    ]);
    logger.info({ applicationId: app.id }, 'Auto-approved overdue submission');
  }
}

const outboxTimer = setInterval(() => {
  relayOutbox().catch((err) => logger.error({ err }, 'Outbox relay error'));
}, 3000);

const autoApproveTimer = setInterval(() => {
  runAutoApprove().catch((err) => logger.error({ err }, 'Auto-approve sweep error'));
}, 60_000);

async function shutdown() {
  clearInterval(outboxTimer);
  clearInterval(autoApproveTimer);
  await Promise.all([
    payoutWorker.close(),
    scamWorker.close(),
    notifyWorker.close(),
    payoutQueue.close(),
    scamQueue.close(),
    notifyQueue.close(),
    prisma.$disconnect(),
    connection.quit(),
  ]);
  process.exit(0);
}

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);

logger.info('st. GIGS worker started (payouts, scam-scan, notifications, outbox relay, auto-approve)');
