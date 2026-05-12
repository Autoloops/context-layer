import { defineCommand } from 'citty';
import { boot } from '../../server/lifecycle.js';

export const serveCommand = defineCommand({
  meta: { name: 'serve', description: 'Run the memory daemon in the foreground' },
  async run() {
    await boot();
  },
});
