import {
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import type { Response } from 'express';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { getEnv } from '../config/env';
import { AuthService } from '../auth/auth.service';
import { PrismaService } from '../common/prisma.service';

@Controller('demo')
export class DemoController {
  constructor(
    private readonly authService: AuthService,
    private readonly prisma: PrismaService,
  ) {}

  private assertDemoMode() {
    if (!getEnv().DEMO_MODE || getEnv().NODE_ENV === 'production') {
      throw new NotFoundException();
    }
  }

  @Get('accounts')
  getAccounts() {
    this.assertDemoMode();
    const raw = JSON.parse(
      readFileSync(join(__dirname, '../../prisma/demo-users.json'), 'utf8'),
    );
    // Never return passwords
    return {
      students: raw.students.map((s: { email: string; name: string; persona: string }) => ({
        email: s.email,
        name: s.name,
        persona: s.persona,
      })),
      employers: raw.employers.map((e: { email: string; businessName: string; persona: string; status: string }) => ({
        email: e.email,
        name: e.businessName,
        status: e.status,
        persona: e.persona,
      })),
      assessors: raw.assessors.map((a: { email: string; name: string; title: string; persona: string }) => ({
        email: a.email,
        name: a.name,
        title: a.title,
        persona: a.persona,
      })),
    };
  }

  @Post('login/:email')
  async quickLogin(
    @Param('email') email: string,
    @Res({ passthrough: true }) res: Response,
  ) {
    this.assertDemoMode();
    const normalized = email.trim().toLowerCase();
    if (!normalized.endsWith('@demo.st')) {
      throw new NotFoundException();
    }
    const user = await this.prisma.user.findUnique({ where: { email: normalized } });
    if (!user || user.status !== 'ACTIVE') {
      // Same generic error for suspended accounts (e.g. quicktask.employer@demo.st)
      throw new UnauthorizedException('Invalid email or password for this account type');
    }
    const demoPassword = process.env.SEED_DEMO_PASSWORD;
    if (!demoPassword) {
      throw new NotFoundException();
    }
    return this.authService.login({ email: normalized, password: demoPassword }, res);
  }
}
