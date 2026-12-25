import { mkdirSync, appendFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { env } from '../env.js';

type Level = 'debug' | 'info' | 'warn' | 'error' | 'fatal';

const LEVEL_ORDER: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
  fatal: 50
};

const minLevel = LEVEL_ORDER[(env.logLevel as Level) in LEVEL_ORDER ? (env.logLevel as Level) : 'info'];

function ensureLogDir(): void {
  if (!existsSync(env.logDir)) mkdirSync(env.logDir, { recursive: true });
}

function timestamp(): string {
  return new Date().toISOString();
}

function write(level: Level, message: string, extra?: unknown): void {
  if (LEVEL_ORDER[level] < minLevel) return;

  const line = `[${timestamp()}] [${level.toUpperCase()}] ${message}`;
  const consoleMethod =
    level === 'error' || level === 'fatal'
      ? console.error
      : level === 'warn'
        ? console.warn
        : console.log;

  if (extra !== undefined) consoleMethod(line, extra);
  else consoleMethod(line);

  try {
    ensureLogDir();
    const fileLine =
      extra !== undefined
        ? `${line} ${typeof extra === 'string' ? extra : JSON.stringify(extra)}\n`
        : `${line}\n`;
    appendFileSync(join(env.logDir, 'bot.log'), fileLine);
  } catch {
    // swallow file write errors – console already has the message
  }
}

export const logger = {
  debug: (msg: string, extra?: unknown) => write('debug', msg, extra),
  info: (msg: string, extra?: unknown) => write('info', msg, extra),
  warn: (msg: string, extra?: unknown) => write('warn', msg, extra),
  error: (msg: string, extra?: unknown) => write('error', msg, extra),
  fatal: (msg: string, extra?: unknown) => write('fatal', msg, extra)
};
