import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ── Глобальний фільтр винятків ─────────────────────────────────────────────
  // Повертає уніфікований формат: { statusCode, timestamp, path, method, message }
  app.useGlobalFilters(new HttpExceptionFilter());

  // ── Глобальна валідація DTO ────────────────────────────────────────────────
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist:            true,   // відкидає поля, яких немає в DTO
      forbidNonWhitelisted: true,   // кидає 400 якщо є зайві поля
      transform:            true,   // автоматично перетворює типи (string -> number)
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // ── Swagger / OpenAPI ──────────────────────────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('Subscription Platform API')
    .setDescription(
      'RESTful API для платформи керування підписками.\n\n' +
      '**Лабораторна робота №3** — NestJS + TypeORM + PostgreSQL\n\n' +
      'Підтримує: повний CRUD, фільтрацію, пагінацію, сортування, транзакційність.',
    )
    .setVersion('2.0')
    .addTag('users',         'Керування користувачами')
    .addTag('plans',         'Плани підписок')
    .addTag('subscriptions', 'Підписки користувачів')
    .addTag('payments',      'Платежі')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  const port = Number(process.env.APP_PORT) || 3000;
  await app.listen(port);

  console.log(`\n🚀 Application is running on: http://localhost:${port}`);
  console.log(`📖 Swagger UI:               http://localhost:${port}/api\n`);
}

bootstrap();
