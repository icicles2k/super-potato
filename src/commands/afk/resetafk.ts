import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { clearAfk } from '../../lib/afk.js';
import { pickMember, announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'resetafk',
  description: 'Clear AFK status for a member (or yourself).',
  category: 'afk',
  usage: '[member]',
  staffOnly: true,
  cooldownSeconds: 3
})
export class ResetAfkCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const member = (await pickMember(message, args)) ?? message.member!;
    const cleared = await clearAfk(message.guild!.id, member.id);
    await announce(
      message,
      cleared
        ? `Cleared AFK for **${member.user.tag}**.`
        : `**${member.user.tag}** was not AFK.`
    );
  }
}
