import postgres from 'postgres';
import { env } from '../config/env.js';

export const sql = postgres(env.DATABASE_URL, {
  max: 10,
  prepare: false,
});

export type Sql = typeof sql;
