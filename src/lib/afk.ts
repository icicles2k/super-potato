import type { Message, GuildMember } from 'discord.js';
import { AfkStatus } from '../models/AfkStatus.js';
import { truncate } from './utils.js';

export async function setAfk(
  guildId: string,
  userId: string,
  reason: string
): Promise<void> {
  await AfkStatus.findOneAndUpdate(
    { guildId, userId },
    { reason: reason.slice(0, 200), since: new Date() },
    { upsert: true }
  );
}

export async function clearAfk(guildId: string, userId: string): Promise<boolean> {
  const result = await AfkStatus.deleteOne({ guildId, userId });
  return (result.deletedCount ?? 0) > 0;
}

export async function getAfk(guildId: string, userId: string) {
  return AfkStatus.findOne({ guildId, userId }).lean();
}

export async function handleAfkOnMessage(message: Message): Promise<void> {
  if (!message.guild || message.author.bot) return;

  // clear own AFK on speak
  const cleared = await clearAfk(message.guild.id, message.author.id);
  if (cleared) {
    await message.reply({
      content: `Welcome back, <@${message.author.id}>. Your AFK status was removed.`,
      allowedMentions: { users: [message.author.id] }
    }).catch(() => null);
  }

  // notify if mentioning AFK users
  const mentioned = message.mentions.members;
  if (!mentioned?.size) return;

  for (const [, member] of mentioned) {
    const status = await getAfk(message.guild.id, member.id);
    if (status) {
      await message.reply({
        content: `${member.displayName} is AFK: ${truncate(status.reason, 100)}`,
        allowedMentions: { parse: [] }
      }).catch(() => null);
    }
  }
}
