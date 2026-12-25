import type { Message, GuildMember } from 'discord.js';
import { MINUTE, SECOND } from '../utils.js';
import { logger } from '../logging/logger.js';
import { isStaff } from '../permissions.js';
import { timeoutMember, warnMember, actorFromUser } from '../moderation/actions.js';
import { isModuleEnabled } from './automodSettings.js';
import { ensureLoaded, matchWord } from './wordFilter.js';

const config = {
  spamMessages: 5,
  spamWindowMs: 5_000,
  maxMentions: 5,
  capsMinLetters: 12,
  capsRatio: 0.7,
  maxEmojis: 7,
  maxLines: 6,
  maxCharacters: 2000,
  warnExpiresInDays: 1,
  severeMuteMs: 10 * 60 * 1000 // 10 min for SEVERE words
};

// in-memory spam tracking (lightweight; Redis can be added later if multi-instance)
const recentMessages = new Map<string, number[]>();

function trackSpam(userId: string): number {
  const now = Date.now();
  const key = userId;
  let times = recentMessages.get(key) ?? [];
  times = times.filter((t) => now - t < config.spamWindowMs);
  times.push(now);
  recentMessages.set(key, times);
  return times.length;
}

const scamPhrases = [
  /free\s+(?:discord\s+)?nitro/i,
  /(?:nitro|steam)[^\n]{0,40}(?:gift|giveaway|airdrop)/i,
  /claim\s+(?:your|the|a)\s+(?:gift|reward|prize|nitro)/i,
  /you(?:'|\u2019)?ve\s+been\s+(?:gifted|selected|chosen)/i
];

const scamDomains = [
  /\b(?:dlscord|disc0rd|discorcl|discrod|dicsord|d1scord)\.[a-z]{2,}/i,
  /discord[-.]?(?:gifts?|nitro|promo|airdrop)\.(?!com\b|gg\b)[a-z]{2,}/i
];

export async function runAutomod(message: Message): Promise<boolean> {
  if (!message.guild || !message.member || message.author.bot) return false;
  if (isStaff(message.member)) return false;

  const content = message.content ?? '';
  const guildId = message.guild.id;
  const member = message.member;
  const actor = actorFromUser(message.client.user!);

  try {
    await ensureLoaded();

    // --- words ---
    if (await isModuleEnabled(guildId, 'words')) {
      const hit = matchWord(content);
      if (hit) {
        await message.delete().catch(() => null);
        if (hit.severity === 'SEVERE') {
          await timeoutMember(member, {
            guild: message.guild,
            actor,
            reason: `Automod: severe word (${hit.word})`,
            durationMs: config.severeMuteMs,
            content,
            source: 'AUTOMOD'
          });
        } else {
          await warnMember(member, {
            guild: message.guild,
            actor,
            reason: `Automod: filtered word (${hit.word})`,
            content,
            source: 'AUTOMOD',
            expiresInDays: config.warnExpiresInDays
          });
        }
        return true;
      }
    }

    // --- scam ---
    if (await isModuleEnabled(guildId, 'scam')) {
      const isScam =
        scamPhrases.some((r) => r.test(content)) || scamDomains.some((r) => r.test(content));
      if (isScam) {
        await message.delete().catch(() => null);
        await timeoutMember(member, {
          guild: message.guild,
          actor,
          reason: 'Automod: suspected scam',
          durationMs: 60 * 60 * 1000,
          content,
          source: 'AUTOMOD'
        });
        return true;
      }
    }

    // --- spam ---
    if (await isModuleEnabled(guildId, 'spam')) {
      const count = trackSpam(message.author.id);
      if (count >= config.spamMessages) {
        await message.delete().catch(() => null);
        await timeoutMember(member, {
          guild: message.guild,
          actor,
          reason: 'Automod: message spam',
          durationMs: 5 * 60 * 1000,
          content,
          source: 'AUTOMOD'
        });
        return true;
      }
    }

    // --- mentions ---
    if (await isModuleEnabled(guildId, 'mentions')) {
      const mentions = message.mentions.users.size + message.mentions.roles.size;
      if (mentions > config.maxMentions) {
        await message.delete().catch(() => null);
        await warnMember(member, {
          guild: message.guild,
          actor,
          reason: 'Automod: mass mentions',
          content,
          source: 'AUTOMOD',
          expiresInDays: config.warnExpiresInDays
        });
        return true;
      }
    }

    // --- caps ---
    if (await isModuleEnabled(guildId, 'caps')) {
      const letters = content.replace(/[^a-zA-Z]/g, '');
      if (letters.length >= config.capsMinLetters) {
        const upper = letters.replace(/[^A-Z]/g, '').length;
        if (upper / letters.length >= config.capsRatio) {
          await message.delete().catch(() => null);
          await warnMember(member, {
            guild: message.guild,
            actor,
            reason: 'Automod: excessive caps',
            content,
            source: 'AUTOMOD',
            expiresInDays: config.warnExpiresInDays
          });
          return true;
        }
      }
    }

    // --- length / lines / emojis ---
    if (await isModuleEnabled(guildId, 'length')) {
      const lines = content.split('\n').length;
      const emojiCount = (content.match(/<a?:\w+:\d+>/g) ?? []).length;
      if (
        content.length > config.maxCharacters ||
        lines > config.maxLines ||
        emojiCount > config.maxEmojis
      ) {
        await message.delete().catch(() => null);
        await warnMember(member, {
          guild: message.guild,
          actor,
          reason: 'Automod: message too long / too many emojis or lines',
          content,
          source: 'AUTOMOD',
          expiresInDays: config.warnExpiresInDays
        });
        return true;
      }
    }
  } catch (err) {
    logger.error('Automod error', err);
  }

  return false;
}
