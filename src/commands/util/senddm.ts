import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { pickUser, announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'senddm',
  description: 'Send a DM to a user (staff).',
  category: 'util',
  aliases: ['dm'],
  usage: '<user> <message>',
  staffOnly: true,
  cooldownSeconds: 5
})
export class SenddmCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const user = await pickUser(args);
    if (!user) {
      await announce(message, 'Provide a user.');
      return;
    }
    const text = await args.rest('string').catch(() => null);
    if (!text?.trim()) {
      await announce(message, 'Provide a message body.');
      return;
    }

    try {
      await user.send(text.trim().slice(0, 2000));
      await announce(message, `DM sent to **${user.tag}**.`);
    } catch {
      await announce(message, `Could not DM **${user.tag}** (closed DMs or blocked).`);
    }
  }
}
