import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { actorFromUser, timeoutMember } from '../../lib/moderation/actions.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { parseDuration, withLock, formatDuration } from '../../lib/utils.js';
import { MAX_TIMEOUT_MS } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'mute',
  description: 'Timeout a member.',
  category: 'moderation',
  aliases: ['timeout', 'to'],
  usage: '<member> <duration> [reason]',
  staffOnly: true,
  cooldownSeconds: 2
})
export class MuteCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Please mention a member to mute.');
      return;
    }
    assertCanModerate(executor, member);

    const durationRaw = await args.pick('string').catch(() => null);
    if (!durationRaw) {
      await announce(message, 'Provide a duration (e.g. `10m`, `1h`, `1d`).');
      return;
    }
    const durationMs = parseDuration(durationRaw);
    if (!durationMs || durationMs > MAX_TIMEOUT_MS) {
      await announce(message, 'Invalid duration. Max is 28 days.');
      return;
    }

    const reason = await pickReason(args);

    await withLock(`mod:${member.id}`, async () => {
      const infraction = await timeoutMember(member, {
        guild: message.guild!,
        actor: actorFromUser(message.author),
        reason,
        durationMs
      });
      await announce(
        message,
        `Muted **${member.user.tag}** for ${formatDuration(durationMs)}. Case \`${infraction._id}\`.`
      );
    });
  }
}
