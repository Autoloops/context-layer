import { defineCommand } from 'citty';
import { client } from '../client.js';

export const healthCommand = defineCommand({
  meta: { name: 'health', description: 'Hit the daemon /health endpoint' },
  async run() {
    const body = (await client.get('/health')) as {
      ok: boolean;
      db: string;
      uptimeMs: number;
      pid: number;
      version: string;
    };
    const uptimeS = Math.round((body.uptimeMs ?? 0) / 1000);
    console.log(
      `${body.ok ? 'OK' : 'DEGRADED'} | db=${body.db} | uptime=${uptimeS}s | pid=${body.pid} | v${body.version}`,
    );
    if (!body.ok) process.exit(1);
  },
});
