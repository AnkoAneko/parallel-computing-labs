import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CacheModule } from '@nestjs/cache-manager';
import { PlansModule } from './plans/plans.module';
import { SubscriptionPlanEntity } from './plans/plan.entity';
import { redisStore } from 'cache-manager-ioredis-yet';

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
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => ({
        store: await redisStore({
          host: process.env.REDIS_HOST || 'localhost',
          port: Number(process.env.REDIS_PORT) || 6379,
        }),
        ttl: 60_000, // 60 секунд за замовчуванням
      }),
    }),
    PlansModule,
  ],
})
export class AppModule {}
