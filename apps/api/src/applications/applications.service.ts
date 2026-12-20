import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  assertTransition,
  can,
  computeMatchScore,
  CreateApplicationDto,
  CreateSubmissionDto,
  MAX_REVISION_ROUNDS,
  ReviewSubmissionDto,
  TransitionApplicationDto,
} from '@st-gigs/shared';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../common/redis.service';
import { AuthUser } from '../common/auth.guard';

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async apply(user: AuthUser, dto: CreateApplicationDto, idempotencyKey?: string) {
    if (!can(user, 'application:create')) {
      throw new ForbiddenException('Only students can apply to gigs');
    }

    if (idempotencyKey) {
      const existingByKey = await this.prisma.application.findUnique({
        where: { idempotencyKey },
      });
      if (existingByKey) return existingByKey;
    }

    const gig = await this.prisma.gig.findUnique({
      where: { id: dto.gigId },
      include: { skills: { include: { skill: true } } },
    });
    if (!gig || gig.status !== 'PUBLISHED') {
      throw new NotFoundException('Gig is not open for applications');
    }

    const duplicate = await this.prisma.application.findUnique({
      where: { gigId_studentId: { gigId: dto.gigId, studentId: user.id } },
    });
    if (duplicate) {
      throw new ConflictException('You have already applied to this gig');
    }

    const studentProfile = await this.prisma.studentProfile.findUnique({
      where: { userId: user.id },
      include: { skills: { include: { skill: true } } },
    });

    const match = studentProfile
      ? computeMatchScore(
          {
            skills: studentProfile.skills.map((ss) => ({
              skillId: ss.skillId,
              name: ss.skill.name,
              verified: ss.verified,
              level: ss.level,
            })),
            completedGigs: studentProfile.completedGigsCount,
            weeklyHours: studentProfile.weeklyHours,
            city: studentProfile.city,
            remoteOk: studentProfile.remoteOk,
          },
          {
            requiredSkills: gig.skills.map((gs) => ({
              skillId: gs.skillId,
              name: gs.skill.name,
            })),
            beginnerFriendly: gig.beginnerFriendly,
            estimatedHoursPerWeek: gig.estimatedHours,
            mode: gig.mode,
            city: gig.city,
            payPaise: gig.payPaise,
            publishedAt: gig.publishedAt ?? gig.createdAt,
          },
        )
      : { score: 50, reasons: [] };

    const app = await this.prisma.$transaction(async (tx) => {
      const created = await tx.application.create({
        data: {
          gigId: dto.gigId,
          studentId: user.id,
          teamId: dto.teamId,
          status: 'APPLIED',
          matchScore: match.score,
          matchReasons: match.reasons,
          pitch: dto.pitch,
          availabilityNote: dto.availabilityNote,
          answers: dto.answers,
          portfolioItemIds: dto.portfolioItemIds,
          idempotencyKey: idempotencyKey ?? null,
        },
      });

      await tx.applicationEvent.create({
        data: {
          applicationId: created.id,
          fromStatus: null,
          toStatus: 'APPLIED',
          actorId: user.id,
          note: 'Application submitted',
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'application.status_changed',
          payload: {
            applicationId: created.id,
            studentId: user.id,
            employerId: gig.employerId,
            toStatus: 'APPLIED',
          },
        },
      });

      return created;
    });

    await this.redis.publish(`user:${gig.employerId}:events`, {
      type: 'application.created',
      applicationId: app.id,
      gigId: gig.id,
    });

    return app;
  }

  async listMine(user: AuthUser) {
    return this.prisma.application.findMany({
      where: { studentId: user.id },
      orderBy: { updatedAt: 'desc' },
      include: {
        gig: {
          include: {
            employer: {
              select: { businessName: true, verificationStatus: true, trustScore: true },
            },
          },
        },
        events: { orderBy: { createdAt: 'asc' } },
        submissions: { orderBy: { round: 'desc' } },
        payouts: true,
      },
    });
  }

  async listForGig(user: AuthUser, gigId: string) {
    const gig = await this.prisma.gig.findUnique({ where: { id: gigId } });
    if (!gig) throw new NotFoundException('Gig not found');
    if (!can(user, 'gig:view_applicants', { employerId: gig.employerId })) {
      throw new ForbiddenException('You can only view applicants for your own gigs');
    }

    return this.prisma.application.findMany({
      where: { gigId },
      orderBy: [{ matchScore: 'desc' }, { createdAt: 'asc' }],
      include: {
        student: {
          select: {
            id: true,
            name: true,
            studentVerified: true,
            // Minimize PII: hide email until HIRED or beyond
            studentProfile: {
              include: { skills: { include: { skill: true } }, portfolioItems: true },
            },
          },
        },
        events: { orderBy: { createdAt: 'asc' } },
        submissions: { orderBy: { round: 'desc' } },
      },
    });
  }

  async transition(user: AuthUser, applicationId: string, dto: TransitionApplicationDto) {
    const app = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { gig: true },
    });
    if (!app) throw new NotFoundException('Application not found');

    if (
      !can(user, 'application:transition', {
        studentId: app.studentId,
        employerId: app.gig.employerId,
      })
    ) {
      throw new ForbiddenException('Not permitted to update this application');
    }

    // Throws InvalidStateTransitionError (HTTP 409) on illegal transition or wrong role
    assertTransition(app.status, dto.toStatus, user.role);

    if (dto.toStatus === 'HIRED' && app.gig.filledSlots >= app.gig.slots) {
      throw new ConflictException('All slots for this gig are already filled');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const next = await tx.application.update({
        where: { id: app.id },
        data: { status: dto.toStatus },
      });

      if (dto.toStatus === 'HIRED') {
        await tx.gig.update({
          where: { id: app.gigId },
          data: { filledSlots: { increment: 1 } },
        });
      }

      await tx.applicationEvent.create({
        data: {
          applicationId: app.id,
          fromStatus: app.status,
          toStatus: dto.toStatus,
          actorId: user.id,
          note: dto.note,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'application.status_changed',
          payload: {
            applicationId: app.id,
            studentId: app.studentId,
            employerId: app.gig.employerId,
            fromStatus: app.status,
            toStatus: dto.toStatus,
          },
        },
      });

      return next;
    });

    await this.redis.publish(`user:${app.studentId}:events`, {
      type: 'application.status_changed',
      applicationId: app.id,
      toStatus: dto.toStatus,
    });

    return updated;
  }

  async submitWork(user: AuthUser, applicationId: string, dto: CreateSubmissionDto) {
    const app = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { gig: true },
    });
    if (!app) throw new NotFoundException('Application not found');
    if (!can(user, 'application:submit_work', { studentId: app.studentId })) {
      throw new ForbiddenException('Only the hired student can submit work');
    }

    assertTransition(app.status, 'WORK_SUBMITTED', user.role);

    const round = app.revisionCount + 1;
    const result = await this.prisma.$transaction(async (tx) => {
      const submission = await tx.submission.create({
        data: {
          applicationId: app.id,
          round,
          note: dto.note,
          links: dto.links,
          fileKeys: dto.fileKeys,
        },
      });

      await tx.application.update({
        where: { id: app.id },
        data: { status: 'WORK_SUBMITTED', submittedAt: new Date() },
      });

      await tx.applicationEvent.create({
        data: {
          applicationId: app.id,
          fromStatus: app.status,
          toStatus: 'WORK_SUBMITTED',
          actorId: user.id,
          note: `Deliverable round ${round} submitted`,
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'application.work_submitted',
          payload: { applicationId: app.id, employerId: app.gig.employerId },
        },
      });

      return submission;
    });

    await this.redis.publish(`user:${app.gig.employerId}:events`, {
      type: 'application.work_submitted',
      applicationId: app.id,
    });

    return result;
  }

  async reviewSubmission(user: AuthUser, applicationId: string, dto: ReviewSubmissionDto) {
    const app = await this.prisma.application.findUnique({
      where: { id: applicationId },
      include: { gig: true, submissions: { orderBy: { round: 'desc' }, take: 1 } },
    });
    if (!app) throw new NotFoundException('Application not found');
    if (!can(user, 'application:transition', { employerId: app.gig.employerId })) {
      throw new ForbiddenException('Only the gig employer can review submissions');
    }

    if (dto.decision === 'REQUEST_REVISION') {
      if (app.revisionCount >= MAX_REVISION_ROUNDS) {
        throw new BadRequestException(`Maximum of ${MAX_REVISION_ROUNDS} revision rounds reached.`);
      }
      assertTransition(app.status, 'REVISION_REQUESTED', user.role);

      return this.prisma.$transaction(async (tx) => {
        if (app.submissions[0]) {
          await tx.submission.update({
            where: { id: app.submissions[0].id },
            data: { reviewNote: dto.reviewNote, reviewedAt: new Date() },
          });
        }
        const next = await tx.application.update({
          where: { id: app.id },
          data: {
            status: 'REVISION_REQUESTED',
            revisionCount: { increment: 1 },
          },
        });
        await tx.applicationEvent.create({
          data: {
            applicationId: app.id,
            fromStatus: app.status,
            toStatus: 'REVISION_REQUESTED',
            actorId: user.id,
            note: dto.reviewNote,
          },
        });
        return next;
      });
    }

    // APPROVE -> triggers payout job via transactional outbox
    assertTransition(app.status, 'APPROVED', user.role);

    const updated = await this.prisma.$transaction(async (tx) => {
      if (app.submissions[0]) {
        await tx.submission.update({
          where: { id: app.submissions[0].id },
          data: { reviewNote: dto.reviewNote, reviewedAt: new Date() },
        });
      }
      const next = await tx.application.update({
        where: { id: app.id },
        data: { status: 'APPROVED' },
      });
      await tx.applicationEvent.create({
        data: {
          applicationId: app.id,
          fromStatus: app.status,
          toStatus: 'APPROVED',
          actorId: user.id,
          note: dto.reviewNote,
        },
      });
      await tx.payout.upsert({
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
      });
      await tx.outboxEvent.create({
        data: {
          eventType: 'payout.requested',
          payload: {
            applicationId: app.id,
            studentId: app.studentId,
            amountPaise: app.gig.payPaise,
          },
        },
      });
      return next;
    });

    await this.redis.publish(`user:${app.studentId}:events`, {
      type: 'application.status_changed',
      applicationId: app.id,
      toStatus: 'APPROVED',
    });

    return updated;
  }
}
