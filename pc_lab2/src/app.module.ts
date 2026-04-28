import { Module } from '@nestjs/common';
import { UsersModule } from './users/users.module';
import { PlansModule } from './plans/plans.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';
import { SeedModule } from './seed/seed.module';

@Module({
  imports: [UsersModule, PlansModule, SubscriptionsModule, PaymentsModule, SeedModule],
})
export class AppModule {}