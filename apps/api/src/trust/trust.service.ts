import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  can,
  EmployerOnboardingDto,
  SkillLevel,
  StudentOnboardingDto,
  SubmitChallengeDto,
} from '@st-gigs/shared';
import { PrismaService } from '../common/prisma.service';
import { CryptoService } from '../common/crypto.service';
import { AuthUser } from '../common/auth.guard';

interface ChallengeQuestion {
  id: string;
  type: 'mcq' | 'text';
  prompt: string;
  options?: string[];
  answer?: string;
  expectedKeywords?: string[];
}

@Injectable()
export class TrustService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: CryptoService,
  ) {}

  listSkills() {
    return this.prisma.skill.findMany({ orderBy: [{ category: 'asc' }, { name: 'asc' }] });
  }

  listChallenges() {
    return this.prisma.skillChallenge.findMany({
      include: { skill: true },
      orderBy: { title: 'asc' },
    });
  }

  async submitChallenge(user: AuthUser, challengeId: string, dto: SubmitChallengeDto) {
    if (user.role !== 'STUDENT') {
      throw new ForbiddenException('Only students can take skill challenges');
    }
    const challenge = await this.prisma.skillChallenge.findUnique({
      where: { id: challengeId },
    });
    if (!challenge) throw new NotFoundException('Challenge not found');

    const questions = (challenge.questions as unknown as ChallengeQuestion[]) ?? [];
    if (questions.length === 0) throw new BadRequestException('Challenge has no questions');

    let earned = 0;
    for (const q of questions) {
      const submitted = (dto.answers[q.id] ?? '').trim();
      if (q.type === 'mcq') {
        if (submitted && submitted === q.answer) earned += 1;
      } else if (q.type === 'text') {
        const lower = submitted.toLowerCase();
        const keywords = q.expectedKeywords ?? [];
        if (submitted.length >= 15 && keywords.some((k) => lower.includes(k.toLowerCase()))) {
          earned += 1;
        }
      }
    }

    const score = Math.round((earned / questions.length) * 100);
    const passed = score >= challenge.passingScore;
    const levelAwarded: SkillLevel | null = passed
      ? score === 100
        ? 'PROVEN'
        : 'STARTER'
      : null;

    const attempt = await this.prisma.$transaction(async (tx) => {
      const created = await tx.challengeAttempt.create({
        data: {
          challengeId,
          studentId: user.id,
          answers: dto.answers,
          score,
          passed,
          levelAwarded,
        },
      });

      if (passed && levelAwarded) {
        await tx.studentSkill.upsert({
          where: {
            studentId_skillId: { studentId: user.id, skillId: challenge.skillId },
          },
          update: {
            verified: true,
            level: levelAwarded,
            verifiedVia: 'challenge',
            verifiedAt: new Date(),
          },
          create: {
            studentId: user.id,
            skillId: challenge.skillId,
            verified: true,
            level: levelAwarded,
            verifiedVia: 'challenge',
            verifiedAt: new Date(),
          },
        });
      }

      return created;
    });

    return {
      ...attempt,
      badgeAwarded: passed,
      message: passed
        ? `Passed with ${score}%! Verified ${levelAwarded} badge added to your profile.`
        : `Scored ${score}% (${challenge.passingScore}% needed). Review the brief and try again!`,
    };
  }

  async completeStudentOnboarding(user: AuthUser, dto: StudentOnboardingDto) {
    const completeness = Math.min(
      100,
      30 + (dto.bio ? 15 : 0) + Math.min(35, dto.skillIds.length * 10) + (dto.college ? 20 : 0),
    );

    return this.prisma.$transaction(async (tx) => {
      if (dto.name) {
        await tx.user.update({ where: { id: user.id }, data: { name: dto.name } });
      }
      const profile = await tx.studentProfile.upsert({
        where: { userId: user.id },
        update: {
          college: dto.college,
          year: dto.year,
          city: dto.city,
          remoteOk: dto.remoteOk,
          weeklyHours: dto.weeklyHours,
          preferredMinPayPaise: dto.preferredMinPayPaise ?? 0,
          bio: dto.bio ?? '',
          completeness,
        },
        create: {
          userId: user.id,
          college: dto.college,
          year: dto.year,
          city: dto.city,
          remoteOk: dto.remoteOk,
          weeklyHours: dto.weeklyHours,
          preferredMinPayPaise: dto.preferredMinPayPaise ?? 0,
          bio: dto.bio ?? '',
          completeness,
        },
      });

      for (const skillId of dto.skillIds) {
        await tx.studentSkill.upsert({
          where: { studentId_skillId: { studentId: user.id, skillId } },
          update: {},
          create: { studentId: user.id, skillId, level: 'STARTER', verified: false },
        });
      }

      return profile;
    });
  }

  async completeEmployerOnboarding(user: AuthUser, dto: EmployerOnboardingDto) {
    const gstinEnc = dto.gstin ? this.crypto.encrypt(dto.gstin) : null;
    return this.prisma.employerProfile.upsert({
      where: { userId: user.id },
      update: {
        businessName: dto.businessName,
        website: dto.website || null,
        ...(gstinEnc ? { gstinEnc } : {}),
        description: dto.description ?? '',
        city: dto.city ?? 'Hyderabad',
      },
      create: {
        userId: user.id,
        businessName: dto.businessName,
        website: dto.website || null,
        gstinEnc,
        description: dto.description ?? '',
        city: dto.city ?? 'Hyderabad',
        verificationStatus: 'PENDING_VERIFICATION',
      },
    });
  }

  async createReport(
    user: AuthUser,
    body: { targetType: 'GIG' | 'EMPLOYER' | 'STUDENT'; targetId: string; reason: string; details?: string },
  ) {
    if (!can(user, 'report:create')) throw new ForbiddenException('Not permitted');
    return this.prisma.report.create({
      data: {
        reporterId: user.id,
        targetType: body.targetType,
        targetId: body.targetId,
        reason: body.reason,
        details: body.details,
      },
    });
  }

  async adminOverview(user: AuthUser) {
    if (!can(user, 'admin:moderate')) throw new ForbiddenException('Admin only');
    const [pendingEmployers, flaggedGigs, openReports, auditLogs] = await Promise.all([
      this.prisma.employerProfile.findMany({
        where: { verificationStatus: 'PENDING_VERIFICATION' },
        include: { user: { select: { id: true, name: true, email: true } } },
      }),
      this.prisma.scamFlag.findMany({
        where: { resolved: false },
        include: {
          gig: {
            include: { employer: { select: { businessName: true } } },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.report.findMany({
        where: { status: 'OPEN' },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.auditLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 25,
      }),
    ]);

    return { pendingEmployers, flaggedGigs, openReports, auditLogs };
  }

  async adminVerifyEmployer(
    user: AuthUser,
    employerUserId: string,
    status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED',
    note?: string,
  ) {
    if (!can(user, 'admin:verify_employer')) throw new ForbiddenException('Admin only');
    const updated = await this.prisma.employerProfile.update({
      where: { userId: employerUserId },
      data: {
        verificationStatus: status,
        verifiedAt: status === 'VERIFIED' ? new Date() : null,
      },
    });
    await this.prisma.auditLog.create({
      data: {
        actorId: user.id,
        action: `EMPLOYER_${status}`,
        entity: 'EmployerProfile',
        entityId: employerUserId,
        metadata: note ? { note } : undefined,
      },
    });
    return updated;
  }
}
