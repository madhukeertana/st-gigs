import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import crypto from 'node:crypto';
import {
  can,
  computeMatchScore,
  CreateGigDto,
  FIRST_500_MAX_PAISE,
  GigQueryDto,
  scanGigForScam,
} from '@st-gigs/shared';
import { PrismaService } from '../common/prisma.service';
import { RedisService } from '../common/redis.service';
import { AuthUser } from '../common/auth.guard';

@Injectable()
export class GigsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async listGigs(query: GigQueryDto, user?: AuthUser) {
    const where: Record<string, unknown> = {
      status: 'PUBLISHED',
      deletedAt: null,
    };

    if (query.category) where.category = query.category;
    if (query.mode) where.mode = query.mode;
    if (query.city) where.city = { contains: query.city, mode: 'insensitive' };
    if (query.beginnerFriendly !== undefined) where.beginnerFriendly = query.beginnerFriendly;
    if (query.teamAllowed !== undefined) where.teamAllowed = query.teamAllowed;
    if (query.escrowOnly) where.escrowStatus = 'FUNDED';
    if (query.first500) {
      where.beginnerFriendly = true;
      where.escrowStatus = 'FUNDED';
      where.payPaise = { lte: FIRST_500_MAX_PAISE };
    } else if (query.minPayPaise !== undefined || query.maxPayPaise !== undefined) {
      where.payPaise = {
        ...(query.minPayPaise !== undefined ? { gte: query.minPayPaise } : {}),
        ...(query.maxPayPaise !== undefined ? { lte: query.maxPayPaise } : {}),
      };
    }
    if (query.skillId) {
      where.skills = { some: { skillId: query.skillId } };
    }
    if (query.q) {
      where.OR = [
        { title: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
        { category: { contains: query.q, mode: 'insensitive' } },
      ];
    }

    const gigs = await this.prisma.gig.findMany({
      where,
      take: query.limit + 1,
      ...(query.cursor ? { cursor: { id: query.cursor }, skip: 1 } : {}),
      orderBy: [{ publishedAt: 'desc' }, { id: 'desc' }],
      include: {
        employer: {
          select: {
            userId: true,
            businessName: true,
            verificationStatus: true,
            trustScore: true,
            avgRating: true,
            paymentOnTimePct: true,
            gigsPostedCount: true,
          },
        },
        skills: { include: { skill: true } },
        _count: { select: { applications: true } },
      },
    });

    const hasMore = gigs.length > query.limit;
    const page = hasMore ? gigs.slice(0, query.limit) : gigs;
    const nextCursor = hasMore ? page[page.length - 1]?.id ?? null : null;

    let studentProfile = null;
    if (user?.role === 'STUDENT') {
      studentProfile = await this.prisma.studentProfile.findUnique({
        where: { userId: user.id },
        include: { skills: { include: { skill: true } } },
      });
    }

    const items = page.map((g) => {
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
              preferredMinPayPaise: studentProfile.preferredMinPayPaise,
            },
            {
              requiredSkills: g.skills.map((gs) => ({
                skillId: gs.skillId,
                name: gs.skill.name,
              })),
              beginnerFriendly: g.beginnerFriendly,
              estimatedHoursPerWeek: g.estimatedHours,
              mode: g.mode,
              city: g.city,
              payPaise: g.payPaise,
              publishedAt: g.publishedAt ?? g.createdAt,
            },
          )
        : null;

      return {
        ...g,
        matchScore: match?.score ?? null,
        matchReasons: match?.reasons ?? [],
      };
    });

    if (studentProfile) {
      items.sort((a, b) => (b.matchScore ?? 0) - (a.matchScore ?? 0));
    }

    return { items, nextCursor, hasMore };
  }

  async getGigDetail(id: string, user?: AuthUser) {
    const cacheKey = `gig:${id}`;
    const cached = await this.redis.getJson<Record<string, unknown>>(cacheKey);
    const gig =
      cached ??
      (await this.prisma.gig.findUnique({
        where: { id },
        include: {
          employer: {
            select: {
              userId: true,
              businessName: true,
              website: true,
              description: true,
              city: true,
              verificationStatus: true,
              trustScore: true,
              avgRating: true,
              paymentOnTimePct: true,
              gigsPostedCount: true,
            },
          },
          skills: { include: { skill: true } },
          screeningQuestions: { orderBy: { order: 'asc' } },
          scamFlags: { where: { resolved: false } },
          _count: { select: { applications: true } },
        },
      }));

    if (!gig) throw new NotFoundException('Gig not found');

    const gigObj = gig as { status: string; employerId: string };
    if (!can(user, 'gig:read', { gigStatus: gigObj.status, employerId: gigObj.employerId })) {
      throw new ForbiddenException('You do not have access to this gig');
    }

    if (!cached && gigObj.status === 'PUBLISHED') {
      await this.redis.setJson(cacheKey, gig, 60);
    }

    return gig;
  }

  async createGig(user: AuthUser, dto: CreateGigDto) {
    if (!can(user, 'gig:create')) throw new ForbiddenException('Only employers can post gigs');

    const gig = await this.prisma.gig.create({
      data: {
        employerId: user.id,
        title: dto.title,
        description: dto.description,
        category: dto.category,
        payPaise: dto.payPaise,
        slots: dto.slots,
        deadline: new Date(dto.deadline),
        mode: dto.mode,
        city: dto.city,
        estimatedHours: dto.estimatedHours,
        beginnerFriendly: dto.beginnerFriendly,
        teamAllowed: dto.teamAllowed,
        deliverables: dto.deliverables,
        status: 'DRAFT',
        escrowStatus: 'UNFUNDED',
        skills: { create: dto.skillIds.map((skillId) => ({ skillId })) },
        screeningQuestions: {
          create: dto.screeningQuestions.map((question, order) => ({ question, order })),
        },
      },
      include: { skills: { include: { skill: true } }, screeningQuestions: true },
    });

    await this.prisma.auditLog.create({
      data: { actorId: user.id, action: 'GIG_CREATED', entity: 'Gig', entityId: gig.id },
    });

    return gig;
  }

  async fundEscrowMock(user: AuthUser, gigId: string) {
    const gig = await this.prisma.gig.findUnique({ where: { id: gigId } });
    if (!gig) throw new NotFoundException('Gig not found');
    if (!can(user, 'gig:update', { employerId: gig.employerId })) {
      throw new ForbiddenException('Not your gig');
    }

    const totalEscrow = gig.payPaise * gig.slots;
    const tx = await this.prisma.$transaction(async (prisma) => {
      const escrow = await prisma.escrowTransaction.create({
        data: {
          gigId: gig.id,
          amountPaise: totalEscrow,
          status: 'FUNDED',
          provider: 'mock',
          providerRef: `order_mock_${crypto.randomBytes(6).toString('hex')}`,
          idempotencyKey: `escrow_${gig.id}_${Date.now()}`,
        },
      });
      await prisma.gig.update({
        where: { id: gig.id },
        data: { escrowStatus: 'FUNDED' },
      });
      return escrow;
    });

    await this.redis.del(`gig:${gigId}`);
    return tx;
  }

  async publishGig(user: AuthUser, gigId: string) {
    const gig = await this.prisma.gig.findUnique({
      where: { id: gigId },
      include: { employer: true },
    });
    if (!gig) throw new NotFoundException('Gig not found');

    const isVerified = gig.employer.verificationStatus === 'VERIFIED';
    if (
      !can(user, 'gig:publish', {
        employerId: gig.employerId,
        employerVerified: isVerified,
      })
    ) {
      throw new ForbiddenException(
        'Your employer account must be verified by an admin before publishing gigs.',
      );
    }

    if (gig.escrowStatus !== 'FUNDED') {
      throw new BadRequestException('Escrow must be funded before publishing a gig.');
    }

    // Run rule-based scam detection before making visible to students
    const scan = scanGigForScam({
      title: gig.title,
      description: gig.description,
      payPaise: gig.payPaise,
      deliverables: Array.isArray(gig.deliverables) ? (gig.deliverables as string[]) : [],
      estimatedHours: gig.estimatedHours,
    });

    if (scan.flagged) {
      await this.prisma.$transaction([
        this.prisma.gig.update({ where: { id: gig.id }, data: { status: 'FLAGGED' } }),
        this.prisma.scamFlag.create({
          data: {
            gigId: gig.id,
            riskScore: scan.riskScore,
            hits: scan.hits as unknown as object,
          },
        }),
        this.prisma.outboxEvent.create({
          data: {
            eventType: 'gig.scam_flagged',
            payload: { gigId: gig.id, riskScore: scan.riskScore },
          },
        }),
      ]);
      return {
        status: 'FLAGGED',
        message: 'This gig was flagged by Trust & Safety and sent for admin review.',
        riskScore: scan.riskScore,
        hits: scan.hits,
      };
    }

    const updated = await this.prisma.$transaction(async (prisma) => {
      const g = await prisma.gig.update({
        where: { id: gig.id },
        data: { status: 'PUBLISHED', publishedAt: new Date() },
      });
      await prisma.employerProfile.update({
        where: { userId: user.id },
        data: { gigsPostedCount: { increment: 1 } },
      });
      await prisma.outboxEvent.create({
        data: { eventType: 'gig.published', payload: { gigId: gig.id } },
      });
      return g;
    });

    await this.redis.del(`gig:${gigId}`);
    return updated;
  }

  async toggleBookmark(user: AuthUser, gigId: string) {
    const existing = await this.prisma.bookmark.findUnique({
      where: { userId_gigId: { userId: user.id, gigId } },
    });
    if (existing) {
      await this.prisma.bookmark.delete({
        where: { userId_gigId: { userId: user.id, gigId } },
      });
      return { bookmarked: false };
    }
    await this.prisma.bookmark.create({ data: { userId: user.id, gigId } });
    return { bookmarked: true };
  }

  async listEmployerGigs(user: AuthUser) {
    return this.prisma.gig.findMany({
      where: { employerId: user.id, deletedAt: null },
      orderBy: { createdAt: 'desc' },
      include: {
        skills: { include: { skill: true } },
        _count: { select: { applications: true } },
      },
    });
  }
}
