import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { PlansModule } from './plans/plans.module';
import { SubscriptionsModule } from './subscriptions/subscriptions.module';
import { PaymentsModule } from './payments/payments.module';
import { SeedModule } from './seed/seed.module';
import { UserEntity } from './users/user.entity';
import { SubscriptionPlanEntity } from './plans/plan.entity';
import { SubscriptionEntity } from './subscriptions/subscription.entity';
import { PaymentEntity } from './payments/payment.entity';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type:     'postgres',
      host:     process.env.DB_HOST     || 'localhost',
      port:     Number(process.env.DB_PORT) || 5433,
      username: process.env.DB_USER     || 'postgres',
      password: process.env.DB_PASS     || 'postgres',
      database: process.env.DB_NAME     || 'subscription_db',
      entities: [UserEntity, SubscriptionPlanEntity, SubscriptionEntity, PaymentEntity],
      migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
      migrationsRun: true,   // запускати міграції автоматично при старті
      synchronize: false,    // НІКОЛИ не використовувати в production
      logging: process.env.NODE_ENV !== 'production',
    }),
    UsersModule,
    PlansModule,
    SubscriptionsModule,
    PaymentsModule,
    SeedModule,
  ],
})
export class AppModule {}
