import { ApplyOptions } from '@sapphire/decorators';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'ping',
  description: 'Check bot latency.',
  category: 'util',
  aliases: ['latency'],
  cooldownSeconds: 3
})
export class PingCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    const sent = await message.reply('Pinging...');
    const latency = sent.createdTimestamp - message.createdTimestamp;
    const api = Math.round(this.container.client.ws.ping);
    await sent.edit(`Pong! Latency: \`${latency}ms\` | API: \`${api}ms\``);
  }
}
