import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { actorFromUser, unbanUser } from '../../lib/moderation/actions.js';
import { pickReason, announce } from '../../lib/moderation/targets.js';
import { withLock } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'unban',
  description: 'Unban a user by ID.',
  category: 'moderation',
  usage: '<userId> [reason]',
  staffOnly: true,
  cooldownSeconds: 3
})
export class UnbanCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const userId = await args.pick('string').catch(() => null);
    if (!userId || !/^\d{17,20}$/.test(userId)) {
      await announce(message, 'Provide a valid user ID.');
      return;
    }
    const reason = await pickReason(args, 'Unbanned.');

    await withLock(`mod:${userId}`, async () => {
      const infraction = await unbanUser(message.guild!, userId, {
        guild: message.guild!,
        actor: actorFromUser(message.author),
        reason
      });
      await announce(message, `Unbanned \`${userId}\`. Case \`${infraction._id}\`.`);
    });
  }
}
