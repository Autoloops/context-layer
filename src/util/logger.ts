import pino from 'pino';
import { env } from '../config/env.js';

const isDev = process.env.NODE_ENV !== 'production';

export const logger = pino(
  { level: env.LOG_LEVEL },
  isDev
    ? pino.transport({
        target: 'pino-pretty',
        options: { destination: 2, colorize: true, translateTime: 'HH:MM:ss.l' },
      })
    : pino.destination(2),
);
