import { defineCommand } from 'citty';
import { stop } from '../daemon-control.js';

export const stopCommand = defineCommand({
  meta: { name: 'stop', description: 'Stop the daemon' },
  async run() {
    const result = await stop();
    if (result === 'not_running') console.log('daemon was not running');
    else if (result === 'stopped') console.log('daemon stopped');
    else console.log('daemon force-killed (did not exit on SIGTERM)');
  },
});
