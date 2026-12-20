import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
  Sse,
  UseGuards,
} from '@nestjs/common';
import { Observable, map, merge, interval } from 'rxjs';
import {
  CreateApplicationDto,
  createApplicationSchema,
  CreateSubmissionDto,
  createSubmissionSchema,
  ReviewSubmissionDto,
  reviewSubmissionSchema,
  TransitionApplicationDto,
  transitionApplicationSchema,
} from '@st-gigs/shared';
import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  Roles,
  RolesGuard,
} from '../common/auth.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { ApplicationsService } from './applications.service';

@Controller('applications')
@UseGuards(JwtAuthGuard)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Post()
  apply(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createApplicationSchema)) dto: CreateApplicationDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.applicationsService.apply(user, dto, idempotencyKey);
  }

  @Get('mine')
  mine(@CurrentUser() user: AuthUser) {
    return this.applicationsService.listMine(user);
  }

  @UseGuards(RolesGuard)
  @Roles('EMPLOYER', 'ADMIN')
  @Get('gig/:gigId')
  forGig(@CurrentUser() user: AuthUser, @Param('gigId') gigId: string) {
    return this.applicationsService.listForGig(user, gigId);
  }

  @Post(':id/transition')
  transition(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(transitionApplicationSchema)) dto: TransitionApplicationDto,
  ) {
    return this.applicationsService.transition(user, id, dto);
  }

  @Post(':id/submit')
  submitWork(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(createSubmissionSchema)) dto: CreateSubmissionDto,
  ) {
    return this.applicationsService.submitWork(user, id, dto);
  }

  @Post(':id/review')
  reviewSubmission(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body(new ZodValidationPipe(reviewSubmissionSchema)) dto: ReviewSubmissionDto,
  ) {
    return this.applicationsService.reviewSubmission(user, id, dto);
  }

  @Sse('stream')
  stream(): Observable<MessageEvent> {
    // Heartbeat stream (Redis pub/sub subscriber hooks in per user channel in production)
    return merge(
      interval(25_000).pipe(
        map(() => ({ data: { type: 'heartbeat', ts: Date.now() } }) as MessageEvent),
      ),
    );
  }
}
