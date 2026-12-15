import cors from 'cors';
import express, { type Express, type Request, type Response } from 'express';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { swaggerDocument } from './config/swagger';
import { errorHandler } from './middlewares/errorHandler';
import { localeMiddleware } from './middlewares/localeMiddleware';
import { productRoutes } from './routes/productRoutes';
import { AppError } from './utils/AppError';

function resolveCorsOrigin(rawOrigin: string): string | string[] | boolean {
  const origins = rawOrigin
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);

  if (origins.length === 0) {
    return false;
  }

  if (origins.length === 1 && origins[0] === '*') {
    return '*';
  }

  return origins;
}

/**
 * Builds and configures the Express application instance.
 */
export function createApp(): Express {
  const app = express();

  app.use(
    cors({
      origin: resolveCorsOrigin(env.CORS_ORIGIN),
    }),
  );
  app.use(localeMiddleware);
  app.use(express.json());

  app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok' });
  });

  app.get('/docs.json', (_req: Request, res: Response) => {
    res.status(200).json(swaggerDocument);
  });

  app.use(
    '/docs',
    swaggerUi.serveWithOptions({ redirect: false }),
    swaggerUi.setup(swaggerDocument, {
      customSiteTitle: 'e-manager API Docs',
    }),
  );

  app.use('/products', productRoutes);

  app.use((_req, _res, next) => {
    next(new AppError(404, 'ROUTE_NOT_FOUND'));
  });

  app.use(errorHandler);

  return app;
}

export const app: Express = createApp();
export default app;
