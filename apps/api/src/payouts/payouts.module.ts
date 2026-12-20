import { Module } from '@nestjs/common';
import { PayoutsController } from './payouts.controller';
import { PayoutsService, MockPayoutProvider } from './payouts.service';

@Module({
  controllers: [PayoutsController],
  providers: [PayoutsService, MockPayoutProvider],
  exports: [PayoutsService],
})
export class PayoutsModule {}
