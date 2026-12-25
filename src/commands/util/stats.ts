import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder, type Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { Colors } from '../../lib/constants.js';
import { formatDuration } from '../../lib/utils.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'stats',
  description: 'Bot statistics.',
  category: 'util',
  aliases: ['botinfo'],
  cooldownSeconds: 5
})
export class StatsCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    const client = this.container.client;
    const uptime = formatDuration(client.uptime ?? 0);
    const mem = process.memoryUsage().heapUsed / 1024 / 1024;

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle('Bot Stats')
      .addFields(
        { name: 'Guilds', value: String(client.guilds.cache.size), inline: true },
        { name: 'Users (cached)', value: String(client.users.cache.size), inline: true },
        { name: 'Uptime', value: uptime, inline: true },
        { name: 'Memory', value: `${mem.toFixed(1)} MB`, inline: true },
        { name: 'Node', value: process.version, inline: true },
        { name: 'Ping', value: `${Math.round(client.ws.ping)}ms`, inline: true }
      )
      .setTimestamp();

    await message.reply({ embeds: [embed] });
  }
}
