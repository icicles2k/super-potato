import { ApplyOptions } from '@sapphire/decorators';
import type { Message, TextChannel } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { unlockChannel } from '../../lib/moderation/channelLocks.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'unlock',
  description: 'Unlock a channel previously locked by the bot.',
  category: 'lockdowns',
  staffOnly: true,
  cooldownSeconds: 3
})
export class UnlockCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    const channel = message.channel as TextChannel;
    if (!channel.isTextBased() || channel.isDMBased()) {
      await announce(message, 'This command only works in text channels.');
      return;
    }
    const result = await unlockChannel(channel);
    await announce(
      message,
      result === 'unlocked' ? 'Channel unlocked.' : 'This channel was not locked by the bot.'
    );
  }
}
