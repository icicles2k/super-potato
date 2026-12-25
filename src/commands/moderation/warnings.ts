import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import { EmbedBuilder, type Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { getUserInfractions, countActiveWarns } from '../../lib/moderation/infractions.js';
import { pickMember, announce } from '../../lib/moderation/targets.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'warnings',
  description: 'List a member’s warnings / infractions.',
  category: 'moderation',
  aliases: ['infractions', 'cases'],
  usage: '<member>',
  staffOnly: true,
  cooldownSeconds: 3
})
export class WarningsCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Mention a member.');
      return;
    }

    const [list, activeWarns] = await Promise.all([
      getUserInfractions(message.guild!.id, member.id, { limit: 15 }),
      countActiveWarns(message.guild!.id, member.id)
    ]);

    if (!list.length) {
      await announce(message, `**${member.user.tag}** has no infractions.`);
      return;
    }

    const lines = list.map(
      (i) =>
        `\`${i._id}\` **${i.type}** — ${i.reason.slice(0, 80)} (<t:${Math.floor(new Date(i.issuedAt).getTime() / 1000)}:R>)`
    );

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle(`Infractions for ${member.user.tag}`)
      .setDescription(lines.join('\n'))
      .setFooter({ text: `Active warns: ${activeWarns}` })
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  }
}
