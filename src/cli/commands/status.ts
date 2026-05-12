import { defineCommand } from 'citty';
import { env } from '../../config/env.js';
import { clearPid, readPid } from '../../server/pidfile.js';

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export const statusCommand = defineCommand({
  meta: { name: 'status', description: 'Show daemon status' },
  async run() {
    const pid = await readPid();
    if (pid === null) {
      console.log('daemon: not running');
      return;
    }
    if (!pidAlive(pid)) {
      await clearPid();
      console.log(`daemon: stale pidfile (pid ${pid} not alive) — cleared`);
      return;
    }
    try {
      const res = await fetch(`${env.SERVER_URL}/health`);
      const body = await res.json().catch(() => null);
      const uptimeS = body && typeof body === 'object' && 'uptimeMs' in body
        ? Math.round(((body as { uptimeMs: number }).uptimeMs ?? 0) / 1000)
        : '?';
      const db = body && typeof body === 'object' && 'db' in body
        ? (body as { db: string }).db
        : '?';
      console.log(`daemon: up  pid=${pid}  uptime=${uptimeS}s  db=${db}`);
    } catch (err) {
      console.log(
        `daemon: pid ${pid} alive but /health unreachable (${err instanceof Error ? err.message : String(err)})`,
      );
    }
  },
});
