import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { actorFromUser, removeTimeout } from '../../lib/moderation/actions.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { withLock } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'unmute',
  description: 'Remove a timeout from a member.',
  category: 'moderation',
  aliases: ['untimeout'],
  usage: '<member> [reason]',
  staffOnly: true,
  cooldownSeconds: 2
})
export class UnmuteCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Please mention a member.');
      return;
    }
    assertCanModerate(executor, member);
    const reason = await pickReason(args, 'Timeout removed.');

    await withLock(`mod:${member.id}`, async () => {
      const infraction = await removeTimeout(member, {
        guild: message.guild!,
        actor: actorFromUser(message.author),
        reason
      });
      await announce(
        message,
        `Unmuted **${member.user.tag}**. Case \`${infraction._id}\`.`
      );
    });
  }
}
