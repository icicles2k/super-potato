import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import { EmbedBuilder, type Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { getInfractionById } from '../../lib/moderation/infractions.js';
import { announce } from '../../lib/moderation/targets.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'case',
  description: 'Look up a single case by ID.',
  category: 'moderation',
  usage: '<caseId>',
  staffOnly: true,
  cooldownSeconds: 2
})
export class CaseCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const id = await args.pick('string').catch(() => null);
    if (!id) {
      await announce(message, 'Provide a case ID.');
      return;
    }

    const doc = await getInfractionById(id);
    if (!doc) {
      await announce(message, 'Case not found.');
      return;
    }

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle(`Case ${doc._id}`)
      .addFields(
        { name: 'Type', value: doc.type, inline: true },
        { name: 'Source', value: doc.source ?? 'MANUAL', inline: true },
        { name: 'User', value: `${doc.username} (\`${doc.userId}\`)`, inline: false },
        { name: 'Moderator', value: `${doc.moderatorName} (\`${doc.moderatorId}\`)`, inline: false },
        { name: 'Reason', value: doc.reason.slice(0, 1024) },
        {
          name: 'Issued',
          value: `<t:${Math.floor(new Date(doc.issuedAt).getTime() / 1000)}:F>`,
          inline: true
        }
      )
      .setTimestamp();

    if (doc.content) embed.addFields({ name: 'Content', value: doc.content.slice(0, 1024) });
    if (doc.durationMs) {
      embed.addFields({ name: 'Duration (ms)', value: String(doc.durationMs), inline: true });
    }

    await message.reply({ embeds: [embed] });
  }
}
