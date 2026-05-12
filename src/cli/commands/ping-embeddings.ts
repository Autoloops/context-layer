import { defineCommand } from 'citty';
import { client } from '../client.js';

export const pingEmbeddingsCommand = defineCommand({
  meta: {
    name: 'ping-embeddings',
    description: 'Embed text and print the resulting vector summary',
  },
  args: {
    text: { type: 'positional', required: true, description: 'Text to embed' },
  },
  async run({ args }) {
    const body = (await client.post('/embeddings', { text: args.text })) as {
      dim: number;
      embedding: number[];
    };
    const first5 = body.embedding.slice(0, 5).map((n) => n.toFixed(4));
    const norm = Math.sqrt(body.embedding.reduce((s, x) => s + x * x, 0));
    console.log(`dim:    ${body.dim}`);
    console.log(`first5: [${first5.join(', ')}]`);
    console.log(`norm:   ${norm.toFixed(4)}`);
  },
});
