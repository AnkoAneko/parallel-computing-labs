import { DataSource } from 'typeorm';
import { UserEntity } from '../users/user.entity';
import { SubscriptionPlanEntity } from '../plans/plan.entity';
import { SubscriptionEntity } from '../subscriptions/subscription.entity';
import { PaymentEntity } from '../payments/payment.entity';

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: 'host.docker.internal',
  port: Number(process.env.DB_PORT) || 5432,
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASS || 'postgres',
  database: process.env.DB_NAME || 'subscription_db',
  entities: [UserEntity, SubscriptionPlanEntity, SubscriptionEntity, PaymentEntity],
  migrations: ['src/database/migrations/*.ts'],
  synchronize: false,
  logging: true,
});
