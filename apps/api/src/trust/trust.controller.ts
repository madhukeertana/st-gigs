import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  adminVerifyEmployerSchema,
  createReportSchema,
  employerOnboardingSchema,
  studentOnboardingSchema,
  submitChallengeSchema,
} from '@st-gigs/shared';
import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../common/auth.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { TrustService } from './trust.service';

@Controller('trust')
export class TrustController {
  constructor(private readonly trustService: TrustService) {}

  @Get('skills')
  skills() {
    return this.trustService.listSkills();
  }

  @Get('challenges')
  challenges() {
    return this.trustService.listChallenges();
  }

  @UseGuards(JwtAuthGuard)
  @Post('challenges/:id/submit')
  submitChallenge(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(submitChallengeSchema)) body: { answers: Record<string, string> },
  ) {
    return this.trustService.submitChallenge(user, id, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('STUDENT')
  @Post('onboarding/student')
  studentOnboarding(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(studentOnboardingSchema))
    body: Parameters<TrustService['completeStudentOnboarding']>[1],
  ) {
    return this.trustService.completeStudentOnboarding(user, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('EMPLOYER')
  @Post('onboarding/employer')
  employerOnboarding(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(employerOnboardingSchema))
    body: Parameters<TrustService['completeEmployerOnboarding']>[1],
  ) {
    return this.trustService.completeEmployerOnboarding(user, body);
  }

  @UseGuards(JwtAuthGuard)
  @Post('reports')
  report(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createReportSchema))
    body: Parameters<TrustService['createReport']>[1],
  ) {
    return this.trustService.createReport(user, body);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Get('admin/overview')
  adminOverview(@CurrentUser() user: AuthUser) {
    return this.trustService.adminOverview(user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('ADMIN')
  @Post('admin/employers/:userId/verify')
  verifyEmployer(
    @CurrentUser() user: AuthUser,
    @Param('userId') userId: string,
    @Body(new ZodValidationPipe(adminVerifyEmployerSchema))
    body: { status: 'VERIFIED' | 'REJECTED' | 'SUSPENDED'; note?: string },
  ) {
    return this.trustService.adminVerifyEmployer(user, userId, body.status, body.note);
  }
}
