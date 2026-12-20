import { Module } from '@nestjs/common';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD } from '@nestjs/core';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { GigsModule } from './gigs/gigs.module';
import { ApplicationsModule } from './applications/applications.module';
import { PayoutsModule } from './payouts/payouts.module';
import { TrustModule } from './trust/trust.module';
import { HealthController } from './health/health.controller';
import { DemoController } from './demo/demo.controller';
import { GlobalExceptionFilter } from './common/global-exception.filter';

@Module({
  imports: [
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    CommonModule,
    AuthModule,
    GigsModule,
    ApplicationsModule,
    PayoutsModule,
    TrustModule,
  ],
  controllers: [HealthController, DemoController],
  providers: [
    { provide: APP_FILTER, useClass: GlobalExceptionFilter },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
