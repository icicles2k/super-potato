import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { actorFromUser, kickMember } from '../../lib/moderation/actions.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { withLock } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'kick',
  description: 'Kick a member.',
  category: 'moderation',
  usage: '<member> [reason]',
  staffOnly: true,
  cooldownSeconds: 3
})
export class KickCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Please mention a member to kick.');
      return;
    }
    assertCanModerate(executor, member);
    const reason = await pickReason(args);

    await withLock(`mod:${member.id}`, async () => {
      const infraction = await kickMember(member, {
        guild: message.guild!,
        actor: actorFromUser(message.author),
        reason
      });
      await announce(
        message,
        `Kicked **${member.user.tag}**. Case \`${infraction._id}\`.`
      );
    });
  }
}
