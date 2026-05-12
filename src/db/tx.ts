import type { TransactionSql } from 'postgres';
import { sql } from './client.js';

export async function withTx<T>(fn: (tx: TransactionSql) => Promise<T>): Promise<T> {
  return sql.begin(fn) as Promise<T>;
}
