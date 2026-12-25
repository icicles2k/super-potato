import { Listener } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { runAutomod } from '../lib/automod/automod.js';
import { handleAfkOnMessage } from '../lib/afk.js';

export class MessageCreateListener extends Listener {
  public constructor(context: Listener.LoaderContext) {
    super(context, { event: 'messageCreate' });
  }

  public override async run(message: Message) {
    if (message.author.bot || !message.guild) return;

    // AFK handling first (lightweight)
    await handleAfkOnMessage(message);

    // Automod (no links)
    await runAutomod(message);
  }
}
