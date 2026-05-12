import { type ChildProcess, spawn } from 'node:child_process';
import { open } from 'node:fs/promises';
import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { clearPid, readPid } from '../server/pidfile.js';

const here = dirname(fileURLToPath(import.meta.url));
const BIN_MEMORY = resolve(here, '../../bin/memory.ts');

function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}

function pidAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

async function probeHealth(timeoutMs: number): Promise<boolean> {
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const res = await fetch(`${env.SERVER_URL}/health`, { signal: ctrl.signal });
    clearTimeout(timer);
    return res.ok || res.status === 503;
  } catch {
    return false;
  }
}

export async function isRunning(): Promise<boolean> {
  const pid = await readPid();
  if (pid === null) return false;
  if (!pidAlive(pid)) {
    await clearPid();
    return false;
  }
  return probeHealth(500);
}

async function spawnDaemon(): Promise<void> {
  await mkdir(env.MEMORY_HOME, { recursive: true });
  const logPath = `${env.MEMORY_HOME}/daemon.log`;
  const logFile = await open(logPath, 'a');
  const logFd = logFile.fd;

  const child: ChildProcess = spawn('npx', ['tsx', BIN_MEMORY, 'serve'], {
    detached: true,
    stdio: ['ignore', logFd, logFd],
    env: process.env,
  });
  child.unref();
  // Hand off the fd ownership to the child; close our handle now.
  await logFile.close();

  const deadline = Date.now() + 8000;
  while (Date.now() < deadline) {
    await sleep(200);
    if (await probeHealth(500)) return;
  }
  throw new Error(
    `daemon failed to start within 8s; see ${logPath} for details`,
  );
}

export async function ensureRunning(): Promise<void> {
  if (await isRunning()) return;
  await spawnDaemon();
}

export async function stop(): Promise<'stopped' | 'not_running' | 'killed'> {
  const pid = await readPid();
  if (pid === null) return 'not_running';
  if (!pidAlive(pid)) {
    await clearPid();
    return 'not_running';
  }
  try {
    process.kill(pid, 'SIGTERM');
  } catch {
    await clearPid();
    return 'not_running';
  }
  const deadline = Date.now() + 5000;
  while (Date.now() < deadline) {
    await sleep(100);
    if (!pidAlive(pid)) {
      await clearPid();
      return 'stopped';
    }
  }
  try {
    process.kill(pid, 'SIGKILL');
  } catch {
    /* already gone */
  }
  await clearPid();
  return 'killed';
}
