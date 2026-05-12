import type { FastifyInstance } from 'fastify';
import { sql } from '../../db/client.js';
import { resetSchema } from '../../db/schema.js';

export async function adminRoutes(app: FastifyInstance): Promise<void> {
  app.post('/admin/reset', async (_req, reply) => {
    const { droppedTables } = await resetSchema(sql);
    return reply.send({
      ok: true,
      droppedTables,
      appliedFrom: 'schema.sql',
    });
  });
}
