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
    .setTitle('Catalog Service API')
    .setDescription('Мікросервіс управління планами підписок — ЛР №4')
    .setVersion('1.0')
    .addTag('plans', 'Плани підписок')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = Number(process.env.APP_PORT) || 3002;
  await app.listen(port);

  console.log(`\n🟡 Catalog Service running on: http://localhost:${port}`);
  console.log(`📖 Swagger UI:                 http://localhost:${port}/api\n`);
}

bootstrap();
