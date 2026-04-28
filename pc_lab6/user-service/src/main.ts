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
    .setTitle('User Service API')
    .setDescription('Мікросервіс керування користувачами — ЛР №4')
    .setVersion('1.0')
    .addTag('users', 'Керування користувачами')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = Number(process.env.APP_PORT) || 3001;
  await app.listen(port);

  console.log(`\n🟢 User Service running on:  http://localhost:${port}`);
  console.log(`📖 Swagger UI:               http://localhost:${port}/api\n`);
}

bootstrap();
