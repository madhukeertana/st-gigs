import { Body, Controller, Get, Headers, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthUser, CurrentUser, JwtAuthGuard } from '../common/auth.guard';
import { PayoutsService } from './payouts.service';

@Controller('payouts')
export class PayoutsController {
  constructor(private readonly payoutsService: PayoutsService) {}

  @UseGuards(JwtAuthGuard)
  @Get('earnings')
  earnings(@CurrentUser() user: AuthUser) {
    return this.payoutsService.getEarnings(user.id);
  }

  @Post('webhooks/razorpay')
  razorpayWebhook(
    @Req() req: Request & { rawBody?: Buffer },
    @Headers('x-razorpay-signature') signature: string | undefined,
    @Body() body: Record<string, unknown>,
  ) {
    const raw = req.rawBody ? req.rawBody.toString('utf8') : JSON.stringify(body);
    return this.payoutsService.handleRazorpayWebhook(raw, signature, body);
  }
}
