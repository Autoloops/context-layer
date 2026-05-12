import OpenAI from 'openai';
import { env } from '../config/env.js';
import type { Embedder } from './types.js';

const OPENAI_BATCH_LIMIT = 2048;

export class OpenAIEmbedder implements Embedder {
  readonly dim: number;
  private readonly model: string;
  private readonly client: OpenAI;

  constructor(opts?: { apiKey?: string; model?: string; dimensions?: number }) {
    this.client = new OpenAI({ apiKey: opts?.apiKey ?? env.OPENAI_API_KEY });
    this.model = opts?.model ?? env.EMBED_MODEL;
    this.dim = opts?.dimensions ?? env.EMBED_DIMS;
  }

  async embed(text: string): Promise<number[]> {
    const res = await this.client.embeddings.create({
      model: this.model,
      input: text,
      dimensions: this.dim,
    });
    const first = res.data[0];
    if (!first) throw new Error('OpenAI returned no embeddings');
    return first.embedding;
  }

  async embedBatch(texts: string[]): Promise<number[][]> {
    if (texts.length === 0) return [];
    const out: number[][] = [];
    for (let i = 0; i < texts.length; i += OPENAI_BATCH_LIMIT) {
      const chunk = texts.slice(i, i + OPENAI_BATCH_LIMIT);
      const res = await this.client.embeddings.create({
        model: this.model,
        input: chunk,
        dimensions: this.dim,
      });
      for (const row of res.data) out.push(row.embedding);
    }
    return out;
  }
}
