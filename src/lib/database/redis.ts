import Redis from 'ioredis';
import { env } from '../env.js';
import { logger } from '../logging/logger.js';

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: 3,
  enableReadyCheck: true,
  lazyConnect: false
});

redis.on('error', (err) => logger.error('Redis error', err));
redis.on('connect', () => logger.debug('Redis connected'));

/** Simple rate-limit / cooldown helper using Redis. Returns remaining ms or 0 if allowed. */
export async function consumeCooldown(
  key: string,
  seconds: number
): Promise<number> {
  const fullKey = `cd:${key}`;
  const now = Date.now();
  const expiresAt = now + seconds * 1000;

  // SET key value NX PX – only sets if key does not exist
  const result = await redis.set(fullKey, String(expiresAt), 'PX', seconds * 1000, 'NX');
  if (result === 'OK') return 0;

  const existing = await redis.get(fullKey);
  if (!existing) return 0;
  return Math.max(0, Number(existing) - now);
}

/** Distributed lock. Returns true if lock acquired. */
export async function acquireLock(
  lockName: string,
  ttlMs = 10_000
): Promise<boolean> {
  const result = await redis.set(`lock:${lockName}`, '1', 'PX', ttlMs, 'NX');
  return result === 'OK';
}

export async function releaseLock(lockName: string): Promise<void> {
  await redis.del(`lock:${lockName}`);
}
