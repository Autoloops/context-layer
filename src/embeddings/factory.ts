import { env } from '../config/env.js';
import { OpenAIEmbedder } from './openai.js';
import type { Embedder } from './types.js';

let cached: Embedder | undefined;

export function getEmbedder(): Embedder {
  if (cached) return cached;
  switch (env.EMBEDDER) {
    case 'openai':
      cached = new OpenAIEmbedder();
      return cached;
  }
}
