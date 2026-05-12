import { env } from '../config/env.js';
import { ensureRunning } from './daemon-control.js';

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

async function request(method: string, path: string, body?: unknown): Promise<unknown> {
  await ensureRunning();
  const init: RequestInit =
    body === undefined
      ? { method }
      : {
          method,
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify(body),
        };
  const url = `${env.SERVER_URL}${path}`;

  let res: Response;
  try {
    res = await fetch(url, init);
  } catch (err) {
    // Race: daemon thought it was up but the listener wasn't ready. Retry once.
    await sleep(200);
    try {
      res = await fetch(url, init);
    } catch (err2) {
      throw new Error(
        `request to ${url} failed: ${err2 instanceof Error ? err2.message : String(err2)}`,
      );
    }
  }

  const text = await res.text();
  let parsed: unknown = text;
  try {
    parsed = text ? JSON.parse(text) : null;
  } catch {
    /* leave as text */
  }
  if (!res.ok && res.status !== 503) {
    throw new Error(
      `HTTP ${res.status} from ${path}: ${typeof parsed === 'string' ? parsed : JSON.stringify(parsed)}`,
    );
  }
  return parsed;
}

export const client = {
  get: (path: string) => request('GET', path),
  post: (path: string, body?: unknown) => request('POST', path, body),
};
