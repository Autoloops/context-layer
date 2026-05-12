import { defineCommand, runMain } from 'citty';
import { healthCommand } from './commands/health.js';
import { pingEmbeddingsCommand } from './commands/ping-embeddings.js';
import { resetCommand } from './commands/reset.js';
import { serveCommand } from './commands/serve.js';
import { statusCommand } from './commands/status.js';
import { stopCommand } from './commands/stop.js';

const main = defineCommand({
  meta: {
    name: 'memory',
    version: '0.0.1',
    description: 'Context Layer CLI',
  },
  subCommands: {
    serve: serveCommand,
    status: statusCommand,
    stop: stopCommand,
    health: healthCommand,
    reset: resetCommand,
    'ping-embeddings': pingEmbeddingsCommand,
  },
});

await runMain(main);
