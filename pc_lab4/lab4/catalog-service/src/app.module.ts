import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlansModule } from './plans/plans.module';
import { SubscriptionPlanEntity } from './plans/plan.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type:        'postgres',
      host:        process.env.DB_HOST     || 'localhost',
      port:        Number(process.env.DB_PORT) || 5432,
      username:    process.env.DB_USER     || 'postgres',
      password:    process.env.DB_PASS     || 'postgres',
      database:    process.env.DB_NAME     || 'catalog_db',
      entities:    [SubscriptionPlanEntity],
      synchronize: true,
      logging:     false,
    }),
    PlansModule,
  ],
})
export class AppModule {}
