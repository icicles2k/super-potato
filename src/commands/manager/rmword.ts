import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { removeWord } from '../../lib/automod/wordFilter.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'rmword',
  description: 'Remove a word from the automod filter.',
  category: 'manager',
  usage: '<word>',
  staffOnly: true,
  cooldownSeconds: 2
})
export class RmwordCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const word = await args.pick('string').catch(() => null);
    if (!word) {
      await announce(message, 'Provide a word to remove.');
      return;
    }
    const ok = await removeWord(word);
    await announce(
      message,
      ok ? `Removed \`${word.toLowerCase()}\`.` : `Word not found.`
    );
  }
}
