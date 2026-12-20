import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  CreateGigDto,
  createGigSchema,
  GigQueryDto,
  gigQuerySchema,
} from '@st-gigs/shared';
import {
  AuthUser,
  CurrentUser,
  JwtAuthGuard,
  OptionalJwtAuthGuard,
  Roles,
  RolesGuard,
} from '../common/auth.guard';
import { ZodValidationPipe } from '../common/zod-validation.pipe';
import { GigsService } from './gigs.service';

@Controller('gigs')
export class GigsController {
  constructor(private readonly gigsService: GigsService) {}

  @UseGuards(OptionalJwtAuthGuard)
  @Get()
  list(
    @Query(new ZodValidationPipe(gigQuerySchema)) query: GigQueryDto,
    @CurrentUser() user?: AuthUser,
  ) {
    return this.gigsService.listGigs(query, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('EMPLOYER', 'ADMIN')
  @Get('employer/mine')
  listMine(@CurrentUser() user: AuthUser) {
    return this.gigsService.listEmployerGigs(user);
  }

  @UseGuards(OptionalJwtAuthGuard)
  @Get(':id')
  detail(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.gigsService.getGigDetail(id, user);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('EMPLOYER')
  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body(new ZodValidationPipe(createGigSchema)) dto: CreateGigDto,
  ) {
    return this.gigsService.createGig(user, dto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('EMPLOYER')
  @Post(':id/fund-escrow')
  fundEscrow(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.gigsService.fundEscrowMock(user, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('EMPLOYER')
  @Post(':id/publish')
  publish(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.gigsService.publishGig(user, id);
  }

  @UseGuards(JwtAuthGuard)
  @Post(':id/bookmark')
  toggleBookmark(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.gigsService.toggleBookmark(user, id);
  }
}
