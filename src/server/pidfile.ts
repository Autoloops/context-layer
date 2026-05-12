import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { env } from '../config/env.js';

export const PID_PATH = join(env.MEMORY_HOME, 'daemon.pid');

export async function writePid(pid: number): Promise<void> {
  await mkdir(dirname(PID_PATH), { recursive: true });
  await writeFile(PID_PATH, String(pid), 'utf-8');
}

export async function readPid(): Promise<number | null> {
  try {
    const raw = (await readFile(PID_PATH, 'utf-8')).trim();
    const pid = Number.parseInt(raw, 10);
    return Number.isFinite(pid) && pid > 0 ? pid : null;
  } catch {
    return null;
  }
}

export async function clearPid(): Promise<void> {
  await rm(PID_PATH, { force: true });
}
