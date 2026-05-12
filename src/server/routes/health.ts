import type { FastifyInstance } from 'fastify';
import { sql } from '../../db/client.js';

const startedAt = Date.now();

export async function healthRoutes(app: FastifyInstance): Promise<void> {
  app.get('/health', async (_req, reply) => {
    let db: 'up' | 'down' = 'down';
    let dbError: string | undefined;
    try {
      await Promise.race([
        sql`SELECT 1`,
        new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 500)),
      ]);
      db = 'up';
    } catch (err) {
      dbError = err instanceof Error ? err.message : String(err);
    }
    const body = {
      ok: db === 'up',
      version: '0.0.1',
      db,
      ...(dbError ? { dbError } : {}),
      uptimeMs: Date.now() - startedAt,
      pid: process.pid,
    };
    return reply.code(db === 'up' ? 200 : 503).send(body);
  });
}
