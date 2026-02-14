import cors from 'cors';
import express from 'express';
import pinoHttp from 'pino-http';

import { env } from './config/env';
import { errorHandler } from './middleware/error-handler';
import { notFound } from './middleware/not-found';
import { actionsRouter } from './routes/actions';
import { devicesRouter } from './routes/devices';
import { healthRouter } from './routes/health';
import { logsRouter } from './routes/logs';
import { overviewRouter } from './routes/overview';
import { readingsRouter } from './routes/readings';
import { rulesRouter } from './routes/rules';
import type { AppContext } from './types';

export const createApp = (context: AppContext): express.Express => {
  const app = express();

  app.locals.context = context;

  app.use(
    pinoHttp({
      logger: context.logger,
      customLogLevel(_req, res, error) {
        if (res.statusCode >= 500 || error) {
          return 'error';
        }
        if (res.statusCode >= 400) {
          return 'warn';
        }
        return 'info';
      },
    }),
  );

  app.use(
    cors({
      origin: env.API_CORS_ORIGIN,
      credentials: false,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/health', healthRouter);

  app.use('/api/overview', overviewRouter);
  app.use('/api/devices', devicesRouter);
  app.use('/api/readings', readingsRouter);
  app.use('/api/rules', rulesRouter);
  app.use('/api/actions', actionsRouter);
  app.use('/api/logs', logsRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
