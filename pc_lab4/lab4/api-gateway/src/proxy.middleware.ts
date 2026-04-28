import { Request, Response, NextFunction } from 'express';
import { createProxyMiddleware, Options } from 'http-proxy-middleware';

/**
 * Мапа маршрутів: префікс → URL мікросервісу
 */
const ROUTES: Record<string, string> = {
  '/users':         process.env.USER_SERVICE_URL    || 'http://localhost:3001',
  '/plans':         process.env.CATALOG_SERVICE_URL || 'http://localhost:3002',
  '/subscriptions': process.env.BILLING_SERVICE_URL || 'http://localhost:3003',
  '/payments':      process.env.BILLING_SERVICE_URL || 'http://localhost:3003',
};

/**
 * Повертає middleware для проксіювання запиту до відповідного мікросервісу.
 * Якщо сервіс недоступний — повертає 503 з описовим повідомленням.
 */
export function buildProxyMiddleware(prefix: string) {
  const target = ROUTES[prefix];

  const options: Options = {
    target,
    changeOrigin: true,
    on: {
      error: (err: Error, req: Request, res: Response) => {
        const service = prefix.replace('/', '');
        (res as Response).status(503).json({
          statusCode: 503,
          timestamp:  new Date().toISOString(),
          path:       req.url,
          method:     req.method,
          message:    `Сервіс "${service}" (${target}) наразі недоступний. Спробуйте пізніше.`,
        });
      },
    },
  };

  return createProxyMiddleware(options) as (req: Request, res: Response, next: NextFunction) => void;
}
