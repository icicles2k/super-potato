import { randomBytes } from 'node:crypto';
import { acquireLock, releaseLock } from './database/redis.js';

export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export function noop(): void {
  /* intentionally empty */
}

export function plural(n: number, singular: string, pluralForm?: string): string {
  return n === 1 ? singular : (pluralForm ?? `${singular}s`);
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1)}…`;
}

/** Generate a short unique case/id string. */
export function generateId(length = 12): string {
  return randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length);
}

/** Simple in-process + Redis distributed lock wrapper. */
export async function withLock<T>(
  name: string,
  fn: () => Promise<T>,
  ttlMs = 15_000
): Promise<T> {
  const acquired = await acquireLock(name, ttlMs);
  if (!acquired) throw new Error(`Could not acquire lock: ${name}`);
  try {
    return await fn();
  } finally {
    await releaseLock(name);
  }
}

export function formatDuration(ms: number): string {
  if (ms < SECOND) return `${ms}ms`;
  if (ms < MINUTE) return `${Math.round(ms / SECOND)}s`;
  if (ms < HOUR) return `${Math.round(ms / MINUTE)}m`;
  if (ms < DAY) return `${Math.round(ms / HOUR)}h`;
  return `${Math.round(ms / DAY)}d`;
}

export function parseDuration(input: string): number | null {
  const match = input.trim().match(/^(\d+)\s*(s|m|h|d|w)$/i);
  if (!match) return null;
  const n = Number(match[1]);
  const unit = match[2].toLowerCase();
  switch (unit) {
    case 's':
      return n * SECOND;
    case 'm':
      return n * MINUTE;
    case 'h':
      return n * HOUR;
    case 'd':
      return n * DAY;
    case 'w':
      return n * 7 * DAY;
    default:
      return null;
  }
}
