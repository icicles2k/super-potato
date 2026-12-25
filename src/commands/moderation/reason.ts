import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { getInfractionById, updateInfractionReason } from '../../lib/moderation/infractions.js';
import { announce } from '../../lib/moderation/targets.js';
import { sendToModLog, baseModEmbed } from '../../lib/moderation/modlog.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'reason',
  description: 'Update the reason on an existing case.',
  category: 'moderation',
  usage: '<caseId> <new reason>',
  staffOnly: true,
  cooldownSeconds: 2
})
export class ReasonCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const id = await args.pick('string').catch(() => null);
    if (!id) {
      await announce(message, 'Provide a case ID.');
      return;
    }
    const reason = await args.rest('string').catch(() => null);
    if (!reason?.trim()) {
      await announce(message, 'Provide a new reason.');
      return;
    }

    const existing = await getInfractionById(id);
    if (!existing) {
      await announce(message, 'Case not found.');
      return;
    }

    await updateInfractionReason(id, reason.trim().slice(0, 500));
    await announce(message, `Updated reason for case \`${id}\`.`);

    await sendToModLog(
      message.guild!,
      baseModEmbed({
        title: 'Case reason updated',
        color: Colors.info,
        caseId: id,
        reason: reason.trim().slice(0, 500),
        extra: {
          Type: existing.type,
          User: `${existing.username} (\`${existing.userId}\`)`,
          'Updated by': message.author.tag
        }
      })
    );
  }
}
