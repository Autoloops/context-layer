import { defineCommand } from 'citty';
import { client } from '../client.js';

export const resetCommand = defineCommand({
  meta: {
    name: 'reset',
    description: 'Drop all tables and reapply schema.sql (DESTRUCTIVE)',
  },
  args: {
    yes: {
      type: 'boolean',
      default: false,
      description: 'Confirm destructive reset',
    },
  },
  async run({ args }) {
    if (!args.yes) {
      console.error('This will drop all tables. Rerun with --yes to confirm.');
      process.exit(1);
    }
    const body = (await client.post('/admin/reset')) as {
      ok: boolean;
      droppedTables: number;
      appliedFrom: string;
    };
    console.log(
      `dropped ${body.droppedTables} table(s); schema reapplied from ${body.appliedFrom}`,
    );
  },
});
