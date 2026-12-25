import { ApplyOptions } from '@sapphire/decorators';
import type { Message, TextChannel } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { lockChannel } from '../../lib/moderation/channelLocks.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'lock',
  description: 'Lock the current channel (Send Messages for @everyone).',
  category: 'lockdowns',
  staffOnly: true,
  cooldownSeconds: 3
})
export class LockCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    const channel = message.channel as TextChannel;
    if (!channel.isTextBased() || channel.isDMBased()) {
      await announce(message, 'This command only works in text channels.');
      return;
    }
    const result = await lockChannel(channel, message.author.id);
    await announce(
      message,
      result === 'locked' ? 'Channel locked.' : 'Channel was already locked by the bot.'
    );
  }
}
