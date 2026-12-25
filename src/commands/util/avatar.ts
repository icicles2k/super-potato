import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder, type Message } from 'discord.js';
import { Args } from '@sapphire/framework';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { Colors } from '../../lib/constants.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'avatar',
  description: "Show a user's avatar.",
  category: 'util',
  aliases: ['av', 'pfp'],
  usage: '[user]',
  cooldownSeconds: 3
})
export class AvatarCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const user = (await args.pick('user').catch(() => null)) ?? message.author;
    const url = user.displayAvatarURL({ size: 4096 });

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle(`${user.tag}'s avatar`)
      .setImage(url)
      .setURL(url);

    await message.reply({ embeds: [embed] });
  }
}
