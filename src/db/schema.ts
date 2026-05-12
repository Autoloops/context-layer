import { readFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Sql } from './client.js';

const here = dirname(fileURLToPath(import.meta.url));
export const SCHEMA_PATH = resolve(here, '../../schema.sql');

async function readSchemaSql(): Promise<string> {
  return readFile(SCHEMA_PATH, 'utf-8');
}

export async function applySchema(sql: Sql): Promise<void> {
  const ddl = await readSchemaSql();
  await sql.unsafe(ddl);
}

export async function resetSchema(sql: Sql): Promise<{ droppedTables: number }> {
  const tables = await sql<{ tablename: string }[]>`
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  `;
  if (tables.length > 0) {
    const list = tables.map((t) => `"${t.tablename}"`).join(', ');
    await sql.unsafe(`DROP TABLE IF EXISTS ${list} CASCADE`);
  }
  await applySchema(sql);
  return { droppedTables: tables.length };
}
