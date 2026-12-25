import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import { EmbedBuilder, type Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { findAlts, linkAlts } from '../../lib/moderation/alts.js';
import { pickUser, announce } from '../../lib/moderation/targets.js';
import { sendToModLog, baseModEmbed } from '../../lib/moderation/modlog.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'alt',
  description: 'Look up or link alternate accounts.',
  category: 'alts',
  aliases: ['alts'],
  usage: '<user> [otherUser]',
  staffOnly: true,
  cooldownSeconds: 3
})
export class AltCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const user = await pickUser(args);
    if (!user) {
      await announce(message, 'Provide a user to look up or link.');
      return;
    }

    const other = await pickUser(args);

    if (other) {
      if (other.id === user.id) {
        await announce(message, 'You cannot link an account to itself.');
        return;
      }
      const linked = await linkAlts(message.guild!.id, user.id, other.id, message.author.id);
      if (!linked) {
        await announce(message, 'Those accounts are already linked.');
        return;
      }
      await announce(message, `Linked **${user.tag}** and **${other.tag}** as alts.`);
      await sendToModLog(
        message.guild!,
        baseModEmbed({
          title: 'Alt accounts linked',
          color: Colors.warn,
          extra: {
            'Account 1': `${user.tag} (\`${user.id}\`)`,
            'Account 2': `${other.tag} (\`${other.id}\`)`,
            'Linked by': message.author.tag
          }
        })
      );
      return;
    }

    const alts = await findAlts(message.guild!.id, user.id);
    if (alts.length === 0) {
      await announce(message, `No alternate accounts linked to **${user.tag}**.`);
      return;
    }

    const lines: string[] = [];
    for (const id of alts) {
      const alt = await this.container.client.users.fetch(id).catch(() => null);
      const inServer = await message.guild!.members.fetch(id).then(() => true).catch(() => false);
      const status = inServer ? 'in server' : 'not in server';
      lines.push(`<@${id}> (${alt?.tag ?? 'unknown'}, \`${id}\`): ${status}`);
    }

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle(`Alt accounts of ${user.tag}`)
      .setDescription(lines.join('\n').slice(0, 4000));

    await message.reply({ embeds: [embed], allowedMentions: { parse: [] } });
  }
}
