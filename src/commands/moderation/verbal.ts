import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { sendToModLog, baseModEmbed } from '../../lib/moderation/modlog.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'verbal',
  description: 'Log a verbal warning (no formal case / no count).',
  category: 'moderation',
  aliases: ['vw'],
  usage: '<member> [reason]',
  staffOnly: true,
  cooldownSeconds: 2
})
export class VerbalCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Mention a member.');
      return;
    }
    assertCanModerate(executor, member);
    const reason = await pickReason(args, 'Verbal warning');

    await sendToModLog(
      message.guild!,
      baseModEmbed({
        title: 'Verbal warning',
        color: Colors.warn,
        target: member.user,
        moderator: message.author,
        reason
      })
    );

    await announce(message, `Verbal warning logged for **${member.user.tag}**.`);
  }
}
