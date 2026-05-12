import Fastify from 'fastify';
import { logger } from '../util/logger.js';
import { adminRoutes } from './routes/admin.js';
import { embeddingsRoutes } from './routes/embeddings.js';
import { healthRoutes } from './routes/health.js';

export function createApp() {
  const app = Fastify({
    loggerInstance: logger,
    disableRequestLogging: false,
  });
  app.register(healthRoutes);
  app.register(adminRoutes);
  app.register(embeddingsRoutes);
  return app;
}
