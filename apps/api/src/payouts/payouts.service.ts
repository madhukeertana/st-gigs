import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import crypto from 'node:crypto';
import { verifyWebhookSignature } from '@st-gigs/shared/server';
import { PrismaService } from '../common/prisma.service';
import { getEnv } from '../config/env';

export interface PayoutResult {
  providerRef: string;
  status: 'PROCESSING' | 'PAID';
}

export interface PayoutProvider {
  readonly name: string;
  initiatePayout(params: {
    idempotencyKey: string;
    recipientId: string;
    amountPaise: number;
  }): Promise<PayoutResult>;
}

/**
 * Default mock payout provider for hackathon demo — no real money moves.
 */
@Injectable()
export class MockPayoutProvider implements PayoutProvider {
  readonly name = 'mock';

  async initiatePayout(params: {
    idempotencyKey: string;
    recipientId: string;
    amountPaise: number;
  }): Promise<PayoutResult> {
    return {
      providerRef: `pay_mock_${crypto.createHash('sha256').update(params.idempotencyKey).digest('hex').slice(0, 12)}`,
      status: 'PAID',
    };
  }
}

@Injectable()
export class PayoutsService {
  private readonly provider: PayoutProvider;

  constructor(private readonly prisma: PrismaService) {
    this.provider = new MockPayoutProvider();
  }

  async getEarnings(studentId: string) {
    const payouts = await this.prisma.payout.findMany({
      where: { recipientId: studentId },
      orderBy: { createdAt: 'desc' },
      include: {
        application: {
          include: {
            gig: {
              select: {
                id: true,
                title: true,
                payPaise: true,
                employer: { select: { businessName: true } },
              },
            },
          },
        },
      },
    });

    const totalPaidPaise = payouts
      .filter((p) => p.status === 'PAID')
      .reduce((sum, p) => sum + p.amountPaise, 0);
    const pendingPaise = payouts
      .filter((p) => p.status === 'PENDING' || p.status === 'PROCESSING')
      .reduce((sum, p) => sum + p.amountPaise, 0);

    return {
      totalPaidPaise,
      pendingPaise,
      completedCount: payouts.filter((p) => p.status === 'PAID').length,
      payouts,
    };
  }

  /**
   * Razorpay webhook handler:
   * - Verifies X-Razorpay-Signature with HMAC-SHA256 using constant-time compare
   * - Processes idempotently using WebhookEvent.providerEventId unique constraint
   */
  async handleRazorpayWebhook(
    rawBody: string,
    signatureHeader: string | undefined,
    payload: Record<string, unknown>,
  ) {
    const secret = getEnv().RAZORPAY_WEBHOOK_SECRET;
    if (!verifyWebhookSignature(rawBody, signatureHeader, secret)) {
      throw new UnauthorizedException('Invalid webhook signature');
    }

    const eventId = (payload.id as string | undefined) ?? (payload.event_id as string | undefined);
    const eventType = (payload.event as string | undefined) ?? 'unknown';
    if (!eventId) {
      throw new BadRequestException('Missing webhook event ID');
    }

    const existing = await this.prisma.webhookEvent.findUnique({
      where: { providerEventId: eventId },
    });
    if (existing) {
      return { status: 'duplicate_ignored', eventId };
    }

    await this.prisma.webhookEvent.create({
      data: {
        provider: 'razorpay',
        providerEventId: eventId,
        eventType,
        payload: payload as object,
      },
    });

    return { status: 'processed', eventId, eventType };
  }

  async executeMockPayout(payoutId: string) {
    return this.prisma.$transaction(async (tx) => {
      const payout = await tx.payout.findUnique({ where: { id: payoutId } });
      if (!payout || payout.status === 'PAID') return payout;

      const res = await this.provider.initiatePayout({
        idempotencyKey: payout.idempotencyKey,
        recipientId: payout.recipientId,
        amountPaise: payout.amountPaise,
      });

      const updated = await tx.payout.update({
        where: { id: payout.id },
        data: { status: 'PAID', providerRef: res.providerRef, paidAt: new Date() },
      });

      await tx.application.update({
        where: { id: payout.applicationId },
        data: { status: 'PAID' },
      });

      await tx.applicationEvent.create({
        data: {
          applicationId: payout.applicationId,
          fromStatus: 'PAYMENT_PROCESSING',
          toStatus: 'PAID',
          note: `Paid via ${this.provider.name} (ref: ${res.providerRef})`,
        },
      });

      return updated;
    });
  }
}
