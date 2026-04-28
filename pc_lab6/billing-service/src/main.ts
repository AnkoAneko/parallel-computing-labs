import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true },
  }));

  const config = new DocumentBuilder()
    .setTitle('Billing Service API')
    .setDescription(
      'Мікросервіс підписок та платежів — ЛР №4\n\n' +
      '**Міжсервісна взаємодія:**\n' +
      '- При створенні підписки звертається до **user-service** (порт 3001) та **catalog-service** (порт 3002)\n' +
      '- При недоступності сервісу повертає `503 Service Unavailable`',
    )
    .setVersion('1.0')
    .addTag('subscriptions', 'Підписки користувачів')
    .addTag('payments', 'Платежі')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = Number(process.env.APP_PORT) || 3003;
  await app.listen(port);

  console.log(`\n🔵 Billing Service running on:  http://localhost:${port}`);
  console.log(`📖 Swagger UI:                  http://localhost:${port}/api`);
  console.log(`🔗 user-service URL:    ${process.env.USER_SERVICE_URL    || 'http://localhost:3001'}`);
  console.log(`🔗 catalog-service URL: ${process.env.CATALOG_SERVICE_URL || 'http://localhost:3002'}\n`);
}

bootstrap();
