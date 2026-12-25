import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { setAfk } from '../../lib/afk.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'afk',
  description: 'Set yourself as AFK.',
  category: 'afk',
  usage: '[reason]',
  cooldownSeconds: 5
})
export class AfkCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const reason = (await args.rest('string').catch(() => null))?.trim() || 'AFK';
    await setAfk(message.guild!.id, message.author.id, reason);
    await announce(message, `You are now AFK: ${reason.slice(0, 100)}`);
  }
}
