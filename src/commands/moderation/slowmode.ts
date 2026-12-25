import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message, TextChannel } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { announce } from '../../lib/moderation/targets.js';
import { parseDuration, formatDuration } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'slowmode',
  description: 'Set channel slowmode (0 to disable).',
  category: 'moderation',
  aliases: ['slow'],
  usage: '<duration|0|off>',
  staffOnly: true,
  cooldownSeconds: 3
})
export class SlowmodeCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const channel = message.channel as TextChannel;
    if (!channel.isTextBased() || channel.isDMBased() || !('setRateLimitPerUser' in channel)) {
      await announce(message, 'Only works in text channels.');
      return;
    }

    const raw = await args.pick('string').catch(() => null);
    if (!raw) {
      await announce(
        message,
        `Current slowmode: **${channel.rateLimitPerUser ? formatDuration(channel.rateLimitPerUser * 1000) : 'off'}**.`
      );
      return;
    }

    if (raw === '0' || raw.toLowerCase() === 'off') {
      await channel.setRateLimitPerUser(0);
      await announce(message, 'Slowmode disabled.');
      return;
    }

    const ms = parseDuration(raw);
    if (!ms || ms > 6 * 60 * 60 * 1000) {
      await announce(message, 'Invalid duration (max 6h). Examples: `5s`, `10m`, `1h`.');
      return;
    }

    const seconds = Math.ceil(ms / 1000);
    await channel.setRateLimitPerUser(seconds);
    await announce(message, `Slowmode set to **${formatDuration(ms)}**.`);
  }
}
