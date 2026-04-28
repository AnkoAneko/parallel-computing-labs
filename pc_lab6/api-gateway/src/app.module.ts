import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { buildProxyMiddleware } from './proxy.middleware';

@Module({})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Проксіюємо кожен префікс до відповідного мікросервісу
    consumer
      .apply(buildProxyMiddleware('/users'))
      .forRoutes('/users*');

    consumer
      .apply(buildProxyMiddleware('/plans'))
      .forRoutes('/plans*');

    consumer
      .apply(buildProxyMiddleware('/subscriptions'))
      .forRoutes('/subscriptions*');

    consumer
      .apply(buildProxyMiddleware('/payments'))
      .forRoutes('/payments*');
  }
}
