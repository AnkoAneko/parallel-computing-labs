import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';
import { SubscriptionEntity } from './subscriptions/subscription.entity';
import { PaymentEntity } from './payments/payment.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type:        'postgres',
      host:        process.env.DB_HOST     || 'localhost',
      port:        Number(process.env.DB_PORT) || 5432,
      username:    process.env.DB_USER     || 'postgres',
      password:    process.env.DB_PASS     || 'postgres',
      database:    process.env.DB_NAME     || 'billing_db',
      entities:    [SubscriptionEntity, PaymentEntity],
      synchronize: true,
      logging:     false,
    }),
    SubscriptionsModule,
    PaymentsModule,
  ],
})
export class AppModule {}
