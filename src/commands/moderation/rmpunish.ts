import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { deleteInfraction, getInfractionById } from '../../lib/moderation/infractions.js';
import { announce } from '../../lib/moderation/targets.js';
import { sendToModLog, baseModEmbed } from '../../lib/moderation/modlog.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'rmpunish',
  description: 'Delete an infraction by case ID.',
  category: 'moderation',
  aliases: ['delcase', 'rmcase'],
  usage: '<caseId>',
  staffOnly: true,
  cooldownSeconds: 3
})
export class RmpunishCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const id = await args.pick('string').catch(() => null);
    if (!id) {
      await announce(message, 'Provide a case ID.');
      return;
    }

    const existing = await getInfractionById(id);
    if (!existing) {
      await announce(message, 'Case not found.');
      return;
    }

    await deleteInfraction(id);
    await announce(message, `Deleted case \`${id}\` (${existing.type} on ${existing.username}).`);

    await sendToModLog(
      message.guild!,
      baseModEmbed({
        title: 'Case deleted',
        color: Colors.error,
        caseId: id,
        extra: {
          Type: existing.type,
          User: `${existing.username} (\`${existing.userId}\`)`,
          'Deleted by': message.author.tag
        }
      })
    );
  }
}
