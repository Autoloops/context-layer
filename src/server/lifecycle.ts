import { env } from '../config/env.js';
import { sql } from '../db/client.js';
import { applySchema } from '../db/schema.js';
import { logger } from '../util/logger.js';
import { createApp } from './app.js';
import { clearPid, writePid } from './pidfile.js';

export async function boot(): Promise<void> {
  logger.info('memory daemon starting');

  try {
    await sql`SELECT 1`;
  } catch (err) {
    logger.error(
      { err },
      `cannot reach Postgres at ${env.DATABASE_URL}. Is "docker compose up -d pg" running?`,
    );
    process.exit(1);
  }

  await applySchema(sql);
  logger.info('schema applied');

  const app = createApp();
  await app.listen({ host: env.HOST, port: env.PORT });
  await writePid(process.pid);
  logger.info(`listening on http://${env.HOST}:${env.PORT}  pid=${process.pid}`);

  let shuttingDown = false;
  const shutdown = async (signal: string) => {
    if (shuttingDown) return;
    shuttingDown = true;
    logger.info(`received ${signal}, shutting down`);
    try {
      await app.close();
      await sql.end({ timeout: 5 });
      await clearPid();
    } catch (err) {
      logger.error({ err }, 'error during shutdown');
    }
    process.exit(0);
  };
  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}
