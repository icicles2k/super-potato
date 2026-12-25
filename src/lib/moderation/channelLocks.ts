import {
  PermissionFlagsBits,
  type Guild,
  type GuildChannel,
  type TextChannel
} from 'discord.js';
import { ChannelLock } from '../../models/ChannelLock.js';

export async function lockChannel(
  channel: TextChannel,
  lockedBy: string
): Promise<'locked' | 'already'> {
  const existing = await ChannelLock.findOne({ channelId: channel.id });
  if (existing) return 'already';

  const everyone = channel.guild.roles.everyone;
  const overwrite = channel.permissionOverwrites.cache.get(everyone.id);
  let previous: 'allow' | 'neutral' = 'neutral';
  if (overwrite?.allow.has(PermissionFlagsBits.SendMessages)) previous = 'allow';

  await channel.permissionOverwrites.edit(everyone, { SendMessages: false });

  await ChannelLock.create({
    channelId: channel.id,
    guildId: channel.guild.id,
    previous,
    lockedBy
  });

  return 'locked';
}

export async function unlockChannel(channel: TextChannel): Promise<'unlocked' | 'notlocked'> {
  const doc = await ChannelLock.findOne({ channelId: channel.id });
  if (!doc) return 'notlocked';

  const everyone = channel.guild.roles.everyone;
  await channel.permissionOverwrites.edit(everyone, {
    SendMessages: doc.previous === 'allow' ? true : null
  });

  await ChannelLock.deleteOne({ channelId: channel.id });
  return 'unlocked';
}

export async function unlockAll(guild: Guild): Promise<number> {
  const locks = await ChannelLock.find({ guildId: guild.id });
  let count = 0;
  for (const lock of locks) {
    const ch = await guild.channels.fetch(lock.channelId).catch(() => null);
    if (ch && ch.isTextBased()) {
      await unlockChannel(ch as TextChannel);
      count += 1;
    } else {
      await ChannelLock.deleteOne({ channelId: lock.channelId });
    }
  }
  return count;
}
