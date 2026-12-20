import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as argon2 from 'argon2';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { Response } from 'express';
import {
  isCollegeEmail,
  LoginDto,
  RegisterDto,
  VerifyOtpDto,
} from '@st-gigs/shared';
import { sha256Hex } from '@st-gigs/shared/server';
import { PrismaService } from '../common/prisma.service';
import { getEnv } from '../config/env';
import { logger } from '../common/logger';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  private cookieNames() {
    const prod = getEnv().NODE_ENV === 'production';
    return {
      access: prod ? '__Host-stgigs_at' : 'stgigs_at',
      refresh: prod ? '__Host-stgigs_rt' : 'stgigs_rt',
      csrf: 'stgigs_csrf',
      secure: prod,
    };
  }

  private issueCookies(res: Response, accessToken: string, refreshToken: string): void {
    const env = getEnv();
    const names = this.cookieNames();
    const csrfToken = crypto.randomBytes(24).toString('hex');

    res.cookie(names.access, accessToken, {
      httpOnly: true,
      secure: names.secure,
      sameSite: 'lax',
      path: '/',
      maxAge: 15 * 60 * 1000,
    });
    res.cookie(names.refresh, refreshToken, {
      httpOnly: true,
      secure: names.secure,
      sameSite: 'lax',
      path: '/api/v1/auth',
      maxAge: env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
    res.cookie(names.csrf, csrfToken, {
      httpOnly: false,
      secure: names.secure,
      sameSite: 'lax',
      path: '/',
      maxAge: env.JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
    });
  }

  clearCookies(res: Response): void {
    const names = this.cookieNames();
    res.clearCookie(names.access, { path: '/' });
    res.clearCookie(names.refresh, { path: '/api/v1/auth' });
    res.clearCookie(names.csrf, { path: '/' });
  }

  private signAccessToken(user: { id: string; role: string; email: string }): string {
    return jwt.sign(
      { sub: user.id, role: user.role, email: user.email },
      getEnv().JWT_ACCESS_SECRET,
      { expiresIn: getEnv().JWT_ACCESS_TTL as jwt.SignOptions['expiresIn'] },
    );
  }

  private async createRefreshSession(userId: string, familyId?: string): Promise<string> {
    const rawToken = crypto.randomBytes(48).toString('hex');
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(
      Date.now() + getEnv().JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
    );
    await this.prisma.refreshToken.create({
      data: {
        tokenHash,
        familyId: familyId ?? crypto.randomUUID(),
        userId,
        expiresAt,
      },
    });
    return rawToken;
  }

  async register(dto: RegisterDto) {
    const existing = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('An account with this email already exists');
    }

    const passwordHash = await argon2.hash(dto.password, {
      type: argon2.argon2id,
      memoryCost: 19456, // >= 19 MiB
      timeCost: 2,
    });

    const studentVerified = dto.role === 'STUDENT' && isCollegeEmail(dto.email);
    const otp = String(crypto.randomInt(100000, 999999));
    const codeHash = sha256Hex(otp);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email: dto.email,
          name: dto.name,
          passwordHash,
          role: dto.role,
          studentVerified,
          ...(dto.role === 'STUDENT'
            ? { studentProfile: { create: {} } }
            : { employerProfile: { create: { businessName: dto.name } } }),
        },
        select: { id: true, email: true, name: true, role: true, studentVerified: true },
      });

      await tx.otpCode.create({
        data: {
          userId: created.id,
          codeHash,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      });

      await tx.outboxEvent.create({
        data: {
          eventType: 'auth.otp_requested',
          payload: { userId: created.id, purpose: 'verify_email' },
        },
      });

      await tx.auditLog.create({
        data: { actorId: created.id, action: 'USER_REGISTERED', entity: 'User', entityId: created.id },
      });

      return created;
    });

    logger.info({ userId: user.id }, 'New user registered; OTP queued for Mailpit');
    return {
      user,
      message: 'Account created. Enter the 6-digit OTP sent to your email.',
      // Expose OTP only in non-production for easy local testing without Mailpit
      ...(getEnv().NODE_ENV !== 'production' ? { devOtp: otp } : {}),
    };
  }

  async verifyOtp(dto: VerifyOtpDto, res: Response) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user) throw new BadRequestException('Invalid verification request');

    const record = await this.prisma.otpCode.findFirst({
      where: { userId: user.id, usedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) throw new BadRequestException('OTP expired. Please request a new one.');
    if (record.attempts >= 5) {
      throw new BadRequestException('Too many attempts. Please request a new OTP.');
    }

    if (record.codeHash !== sha256Hex(dto.code)) {
      await this.prisma.otpCode.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Invalid OTP code');
    }

    await this.prisma.$transaction([
      this.prisma.otpCode.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
      this.prisma.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } }),
    ]);

    const accessToken = this.signAccessToken(user);
    const refreshToken = await this.createRefreshSession(user.id);
    this.issueCookies(res, accessToken, refreshToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentVerified: user.studentVerified,
      },
    };
  }

  async login(dto: LoginDto, res: Response) {
    const user = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (!user || user.deletedAt || user.status !== 'ACTIVE') {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (user.lockedUntil && user.lockedUntil > new Date()) {
      throw new UnauthorizedException('Account temporarily locked. Try again later.');
    }

    const valid = await argon2.verify(user.passwordHash, dto.password);
    if (!valid) {
      const nextFails = user.failedLogins + 1;
      const lockMinutes = nextFails >= 5 ? Math.min(60, 2 ** (nextFails - 4)) : 0;
      await this.prisma.user.update({
        where: { id: user.id },
        data: {
          failedLogins: nextFails,
          ...(lockMinutes > 0
            ? { lockedUntil: new Date(Date.now() + lockMinutes * 60 * 1000) }
            : {}),
        },
      });
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.prisma.user.update({
      where: { id: user.id },
      data: { failedLogins: 0, lockedUntil: null },
    });

    const accessToken = this.signAccessToken(user);
    const refreshToken = await this.createRefreshSession(user.id);
    this.issueCookies(res, accessToken, refreshToken);

    await this.prisma.auditLog.create({
      data: { actorId: user.id, action: 'USER_LOGIN', entity: 'User', entityId: user.id },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        studentVerified: user.studentVerified,
        emailVerified: Boolean(user.emailVerifiedAt),
      },
    };
  }

  async refresh(rawToken: string | undefined, res: Response) {
    if (!rawToken) throw new UnauthorizedException('Missing refresh token');
    const tokenHash = sha256Hex(rawToken);
    const existing = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!existing) throw new UnauthorizedException('Invalid refresh token');

    // Reuse detection: revoke whole family if already revoked/replaced
    if (existing.revokedAt || existing.replacedBy) {
      await this.prisma.refreshToken.updateMany({
        where: { familyId: existing.familyId },
        data: { revokedAt: new Date() },
      });
      this.clearCookies(res);
      throw new UnauthorizedException('Session compromised; please sign in again.');
    }

    if (existing.expiresAt < new Date()) {
      throw new UnauthorizedException('Refresh token expired');
    }

    const newRaw = crypto.randomBytes(48).toString('hex');
    const newHash = sha256Hex(newRaw);
    await this.prisma.$transaction([
      this.prisma.refreshToken.create({
        data: {
          tokenHash: newHash,
          familyId: existing.familyId,
          userId: existing.userId,
          expiresAt: new Date(
            Date.now() + getEnv().JWT_REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000,
          ),
        },
      }),
      this.prisma.refreshToken.update({
        where: { id: existing.id },
        data: { revokedAt: new Date(), replacedBy: newHash },
      }),
    ]);

    const accessToken = this.signAccessToken(existing.user);
    this.issueCookies(res, accessToken, newRaw);
    return { ok: true };
  }

  async logout(rawToken: string | undefined, res: Response) {
    if (rawToken) {
      const tokenHash = sha256Hex(rawToken);
      const existing = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
      if (existing) {
        await this.prisma.refreshToken.updateMany({
          where: { familyId: existing.familyId },
          data: { revokedAt: new Date() },
        });
      }
    }
    this.clearCookies(res);
    return { ok: true };
  }

  async logoutAll(userId: string, res: Response) {
    await this.prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    this.clearCookies(res);
    return { ok: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        studentVerified: true,
        emailVerifiedAt: true,
        studentProfile: {
          include: { skills: { include: { skill: true } }, portfolioItems: true },
        },
        employerProfile: {
          select: {
            businessName: true,
            website: true,
            description: true,
            city: true,
            verificationStatus: true,
            verifiedAt: true,
            trustScore: true,
            avgRating: true,
            paymentOnTimePct: true,
            gigsPostedCount: true,
          },
        },
      },
    });
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }
}
