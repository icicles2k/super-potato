import { ApplyOptions } from '@sapphire/decorators';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'reboot',
  description: 'Shut down the bot process (process manager / Docker will restart it).',
  category: 'util',
  aliases: ['restart'],
  ownerOnly: true,
  cooldownSeconds: 10
})
export class RebootCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    await announce(message, 'Rebooting…');
    // Give Discord a moment to send the reply
    setTimeout(() => process.exit(0), 500);
  }
}
