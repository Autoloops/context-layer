import { homedir } from 'node:os';
import { join } from 'node:path';
import { z } from 'zod';

const EnvSchema = z.object({
  DATABASE_URL: z.url(),
  OPENAI_API_KEY: z.string().min(1),
  EMBEDDER: z.enum(['openai']).default('openai'),
  EMBED_MODEL: z.string().default('text-embedding-3-small'),
  EMBED_DIMS: z.coerce.number().int().positive().default(1024),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error', 'fatal']).default('info'),
  HOST: z.string().default('127.0.0.1'),
  PORT: z.coerce.number().int().positive().default(8765),
  SERVER_URL: z.url().default('http://127.0.0.1:8765'),
  MEMORY_HOME: z.string().default(join(homedir(), '.context-layer')),
});

const parsed = EnvSchema.safeParse(process.env);
if (!parsed.success) {
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  console.error(`Invalid environment variables:\n${issues}`);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;
