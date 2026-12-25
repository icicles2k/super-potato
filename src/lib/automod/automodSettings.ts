import { AutomodSetting } from '../../models/AutomodSetting.js';

const DEFAULT_MODULES = [
  'words',
  'spam',
  'mentions',
  'caps',
  'scam',
  'emojis',
  'length'
] as const;

export type AutomodModule = (typeof DEFAULT_MODULES)[number];

const cache = new Map<string, Map<string, boolean>>();

export async function isModuleEnabled(guildId: string, module: AutomodModule): Promise<boolean> {
  let guildCache = cache.get(guildId);
  if (!guildCache) {
    guildCache = new Map();
    cache.set(guildId, guildCache);
  }

  if (guildCache.has(module)) return guildCache.get(module)!;

  const doc = await AutomodSetting.findOne({ guildId, module }).lean();
  const enabled = doc?.enabled ?? true;
  guildCache.set(module, enabled);
  return enabled;
}

export async function setModuleEnabled(
  guildId: string,
  module: AutomodModule,
  enabled: boolean
): Promise<void> {
  await AutomodSetting.findOneAndUpdate(
    { guildId, module },
    { enabled },
    { upsert: true }
  );
  const guildCache = cache.get(guildId) ?? new Map();
  guildCache.set(module, enabled);
  cache.set(guildId, guildCache);
}

export function listModules(): readonly AutomodModule[] {
  return DEFAULT_MODULES;
}

export function invalidateCache(guildId?: string): void {
  if (guildId) cache.delete(guildId);
  else cache.clear();
}
