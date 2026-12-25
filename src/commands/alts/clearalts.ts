import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { clearAlts } from '../../lib/moderation/alts.js';
import { pickUser, announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'clearalts',
  description: 'Remove all alt links for a user.',
  category: 'alts',
  usage: '<user>',
  staffOnly: true,
  cooldownSeconds: 3
})
export class ClearAltsCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const user = await pickUser(args);
    if (!user) {
      await announce(message, 'Provide a user.');
      return;
    }
    const n = await clearAlts(message.guild!.id, user.id);
    await announce(
      message,
      n > 0
        ? `Cleared **${n}** alt link(s) for **${user.tag}**.`
        : `**${user.tag}** had no alt links.`
    );
  }
}
