import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { pickMember, announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'bean',
  description: 'Fake-ban someone for fun.',
  category: 'fun',
  usage: '<member>',
  cooldownSeconds: 5
})
export class BeanCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Mention someone to bean.');
      return;
    }
    await announce(message, `**${member.user.tag}** has been beaned. 🫘`);
  }
}
