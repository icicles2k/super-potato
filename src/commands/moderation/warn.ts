import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { actorFromUser, warnMember } from '../../lib/moderation/actions.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { withLock } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'warn',
  description: 'Warn a member.',
  category: 'moderation',
  aliases: ['w'],
  usage: '<member> [reason]',
  staffOnly: true,
  cooldownSeconds: 2
})
export class WarnCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Please mention a member to warn.');
      return;
    }

    assertCanModerate(executor, member);
    const reason = await pickReason(args);

    await withLock(`mod:${member.id}`, async () => {
      const infraction = await warnMember(member, {
        guild: message.guild!,
        actor: actorFromUser(message.author),
        reason
      });
      await announce(
        message,
        `Warned **${member.user.tag}**. Case \`${infraction._id}\`.`
      );
    });
  }
}
