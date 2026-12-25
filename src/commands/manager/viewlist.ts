import { ApplyOptions } from '@sapphire/decorators';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { getCachedWords, ensureLoaded } from '../../lib/automod/wordFilter.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'viewlist',
  description: 'List automod filter words.',
  category: 'manager',
  aliases: ['wordlist', 'viewwords'],
  staffOnly: true,
  cooldownSeconds: 5
})
export class ViewlistCommand extends LifeguardCommand {
  public override async messageRun(message: Message) {
    await ensureLoaded();
    const words = getCachedWords();
    if (words.length === 0) {
      await announce(message, 'Filter list is empty.');
      return;
    }

    const lines = words
      .map((w) => `• \`${w.word}\` (${w.severity})`)
      .join('\n')
      .slice(0, 1900);

    await announce(message, `**Automod words** (${words.length}):\n${lines}`);
  }
}
