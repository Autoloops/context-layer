import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { env } from '../../src/config/env.js';
import { client } from '../../src/cli/client.js';
import { ensureRunning, stop } from '../../src/cli/daemon-control.js';
import { sql } from '../../src/db/client.js';
import { newId } from '../../src/util/uuid.js';

const HAS_OPENAI_KEY =
  !!process.env.OPENAI_API_KEY && !process.env.OPENAI_API_KEY.startsWith('sk-...');

describe('foundation smoke test', () => {
  beforeAll(async () => {
    await stop();
    await ensureRunning();
    await client.post('/admin/reset');
  });

  afterAll(async () => {
    await stop();
    await sql.end({ timeout: 5 });
  });

  it('pgvector extension is installed', async () => {
    const rows = await sql<{ extname: string }[]>`
      SELECT extname FROM pg_extension WHERE extname = 'vector'
    `;
    expect(rows).toHaveLength(1);
  });

  it('nodes table exists', async () => {
    const rows = await sql<{ table_name: string }[]>`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_name = 'nodes'
    `;
    expect(rows).toHaveLength(1);
  });

  it('GET /health returns ok with db=up', async () => {
    const body = (await client.get('/health')) as {
      ok: boolean;
      db: string;
      pid: number;
      version: string;
    };
    expect(body.ok).toBe(true);
    expect(body.db).toBe('up');
    expect(body.pid).toBeGreaterThan(0);
    expect(body.version).toBeTruthy();
  });

  it('POST /admin/reset is idempotent', async () => {
    const body = (await client.post('/admin/reset')) as {
      ok: boolean;
      droppedTables: number;
      appliedFrom: string;
    };
    expect(body.ok).toBe(true);
    expect(body.droppedTables).toBeGreaterThanOrEqual(0);
    expect(body.appliedFrom).toBe('schema.sql');
  });

  it.skipIf(!HAS_OPENAI_KEY)(
    'POST /embeddings returns a 1024-dim vector with norm ~1',
    async () => {
      const body = (await client.post('/embeddings', { text: 'hello' })) as {
        dim: number;
        embedding: number[];
      };
      expect(body.dim).toBe(1024);
      expect(body.embedding).toHaveLength(1024);
      expect(body.embedding.every((n) => Number.isFinite(n))).toBe(true);
      const norm = Math.sqrt(body.embedding.reduce((s, x) => s + x * x, 0));
      expect(norm).toBeGreaterThan(0.99);
      expect(norm).toBeLessThan(1.01);
    },
  );

  it.skipIf(!HAS_OPENAI_KEY)(
    'vector insert round-trip via direct SQL',
    async () => {
      const body = (await client.post('/embeddings', { text: 'roundtrip' })) as {
        embedding: number[];
      };
      const vec = `[${body.embedding.join(',')}]`;
      const id = newId();
      await sql.unsafe(
        'INSERT INTO nodes (id, kind, text, embedding) VALUES ($1, $2, $3, $4::vector)',
        [id, 'test', 'roundtrip', vec],
      );
      const count = await sql<{ c: number }[]>`SELECT count(*)::int as c FROM nodes`;
      expect(count[0]?.c).toBe(1);
      const dims =
        await sql<{ d: number }[]>`SELECT vector_dims(embedding) as d FROM nodes WHERE id = ${id}`;
      expect(dims[0]?.d).toBe(1024);
    },
  );

  it('POST /embeddings rejects empty text with 400', async () => {
    const res = await fetch(`${env.SERVER_URL}/embeddings`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text: '' }),
    });
    expect(res.status).toBe(400);
  });
});
