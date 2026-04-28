import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // ── Swagger — документація самого шлюзу ───────────────────────────────────
  const config = new DocumentBuilder()
    .setTitle('API Gateway')
    .setDescription(
      '## Єдина точка входу для мікросервісної платформи підписок — ЛР №4\n\n' +
      '### Маршрутизація запитів\n\n' +
      '| Префікс | Сервіс | Порт |\n' +
      '|---------|--------|------|\n' +
      '| `/users/*` | user-service | 3001 |\n' +
      '| `/plans/*` | catalog-service | 3002 |\n' +
      '| `/subscriptions/*` | billing-service | 3003 |\n' +
      '| `/payments/*` | billing-service | 3003 |\n\n' +
      '> При недоступності сервісу шлюз повертає `503 Service Unavailable`.',
    )
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  const port = Number(process.env.APP_PORT) || 3000;
  await app.listen(port);

  const userUrl    = process.env.USER_SERVICE_URL    || 'http://localhost:3001';
  const catalogUrl = process.env.CATALOG_SERVICE_URL || 'http://localhost:3002';
  const billingUrl = process.env.BILLING_SERVICE_URL || 'http://localhost:3003';

  console.log(`\n🌐 API Gateway running on:   http://localhost:${port}`);
  console.log(`📖 Swagger UI:               http://localhost:${port}/api\n`);
  console.log(`  /users/*         → ${userUrl}`);
  console.log(`  /plans/*         → ${catalogUrl}`);
  console.log(`  /subscriptions/* → ${billingUrl}`);
  console.log(`  /payments/*      → ${billingUrl}\n`);
}

bootstrap();
