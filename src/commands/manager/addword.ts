import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { addWord } from '../../lib/automod/wordFilter.js';
import type { WordSeverity } from '../../models/AutomodWord.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'addword',
  description: 'Add a word to the automod filter.',
  category: 'manager',
  usage: '<word> [filtered|severe]',
  staffOnly: true,
  cooldownSeconds: 2
})
export class AddwordCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const word = await args.pick('string').catch(() => null);
    if (!word || word.length < 2) {
      await announce(message, 'Provide a word (min 2 chars).');
      return;
    }
    const severityRaw = (await args.pick('string').catch(() => 'filtered')).toLowerCase();
    const severity: WordSeverity = severityRaw === 'severe' ? 'SEVERE' : 'FILTERED';

    await addWord(word, severity, message.author.id);
    await announce(message, `Added \`${word.toLowerCase()}\` as **${severity}**.`);
  }
}
