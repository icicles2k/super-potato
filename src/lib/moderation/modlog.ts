import {
  EmbedBuilder,
  type Guild,
  type TextChannel,
  type User
} from 'discord.js';
import { env } from '../env.js';
import { Colors } from '../constants.js';
import { logger } from '../logging/logger.js';

export async function sendToModLog(
  guild: Guild,
  embed: EmbedBuilder
): Promise<void> {
  try {
    const channel = await guild.channels.fetch(env.modLogChannelId).catch(() => null);
    if (!channel || !channel.isTextBased()) return;
    await (channel as TextChannel).send({ embeds: [embed] });
  } catch (err) {
    logger.warn('Failed to send mod log', err);
  }
}

export function baseModEmbed(opts: {
  title: string;
  color?: number;
  target?: User;
  moderator?: User;
  reason?: string;
  caseId?: string;
  extra?: Record<string, string>;
}): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor(opts.color ?? Colors.info)
    .setTitle(opts.title)
    .setTimestamp();

  if (opts.caseId) embed.setFooter({ text: `Case ${opts.caseId}` });

  if (opts.target) {
    embed.addFields({
      name: 'User',
      value: `${opts.target.tag} (\`${opts.target.id}\`)`,
      inline: true
    });
  }
  if (opts.moderator) {
    embed.addFields({
      name: 'Moderator',
      value: `${opts.moderator.tag} (\`${opts.moderator.id}\`)`,
      inline: true
    });
  }
  if (opts.reason) {
    embed.addFields({ name: 'Reason', value: opts.reason.slice(0, 1024) });
  }
  if (opts.extra) {
    for (const [name, value] of Object.entries(opts.extra)) {
      embed.addFields({ name, value: value.slice(0, 1024), inline: true });
    }
  }

  return embed;
}
