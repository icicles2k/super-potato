import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { actorFromUser, banUser } from '../../lib/moderation/actions.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { withLock } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'ban',
  description: 'Ban a member.',
  category: 'moderation',
  usage: '<member> [reason]',
  staffOnly: true,
  cooldownSeconds: 3
})
export class BanCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Please mention a member to ban.');
      return;
    }
    assertCanModerate(executor, member);
    const reason = await pickReason(args);

    await withLock(`mod:${member.id}`, async () => {
      const infraction = await banUser(message.guild!, member.user, {
        guild: message.guild!,
        actor: actorFromUser(message.author),
        reason
      });
      await announce(
        message,
        `Banned **${member.user.tag}**. Case \`${infraction._id}\`.`
      );
    });
  }
}
