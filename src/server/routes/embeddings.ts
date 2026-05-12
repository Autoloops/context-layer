import type { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { getEmbedder } from '../../embeddings/factory.js';

const BodySchema = z.object({
  text: z.string().min(1).max(8000),
});

export async function embeddingsRoutes(app: FastifyInstance): Promise<void> {
  app.post('/embeddings', async (req, reply) => {
    const parsed = BodySchema.safeParse(req.body);
    if (!parsed.success) {
      return reply.code(400).send({
        error: 'invalid_body',
        issues: parsed.error.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    try {
      const embedding = await getEmbedder().embed(parsed.data.text);
      return reply.send({ dim: embedding.length, embedding });
    } catch (err) {
      return reply.code(502).send({
        error: 'embedder',
        detail: err instanceof Error ? err.message : String(err),
      });
    }
  });
}
