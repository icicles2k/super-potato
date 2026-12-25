import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder, type Message } from 'discord.js';
import { Args } from '@sapphire/framework';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'whois',
  description: 'Show info about a member.',
  category: 'util',
  aliases: ['userinfo', 'ui'],
  usage: '[member]',
  cooldownSeconds: 3
})
export class WhoisCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const member =
      (await args.pick('member').catch(() => null)) ?? message.member!;
    const user = member.user;

    const embed = new EmbedBuilder()
      .setColor(member.displayColor || Colors.info)
      .setTitle(user.tag)
      .setThumbnail(user.displayAvatarURL({ size: 256 }))
      .addFields(
        { name: 'ID', value: user.id, inline: true },
        { name: 'Nickname', value: member.nickname ?? 'None', inline: true },
        {
          name: 'Joined',
          value: member.joinedAt ? `<t:${Math.floor(member.joinedAt.getTime() / 1000)}:R>` : 'Unknown',
          inline: true
        },
        {
          name: 'Created',
          value: `<t:${Math.floor(user.createdTimestamp / 1000)}:R>`,
          inline: true
        },
        {
          name: 'Roles',
          value:
            member.roles.cache
              .filter((r) => r.id !== message.guild!.id)
              .sort((a, b) => b.position - a.position)
              .map((r) => r.toString())
              .slice(0, 15)
              .join(' ') || 'None'
        }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  }
}
