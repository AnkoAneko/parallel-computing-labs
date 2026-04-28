import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from './users/users.module';
import { UserEntity } from './users/user.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type:        'postgres',
      host:        process.env.DB_HOST     || 'localhost',
      port:        Number(process.env.DB_PORT) || 5432,
      username:    process.env.DB_USER     || 'postgres',
      password:    process.env.DB_PASS     || 'postgres',
      database:    process.env.DB_NAME     || 'user_db',
      entities:    [UserEntity],
      synchronize: true,   // для розробки — в production замінити на міграції
      logging:     false,
    }),
    UsersModule,
  ],
})
export class AppModule {}
