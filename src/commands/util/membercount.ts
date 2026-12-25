import { ApplyOptions } from '@sapphire/decorators';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'membercount',
  description: 'Show the server member count.',
  category: 'util',
  aliases: ['mc', 'members'],
  cooldownSeconds: 5
})
export class MembercountCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    const guild = message.guild!;
    await message.reply(
      `This server has **${guild.memberCount.toLocaleString()}** members.`
    );
  }
}
