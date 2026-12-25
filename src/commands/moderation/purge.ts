import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message, TextChannel } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'purge',
  description: 'Bulk-delete recent messages (1–100).',
  category: 'moderation',
  aliases: ['clear', 'prune'],
  usage: '<count> [user]',
  staffOnly: true,
  cooldownSeconds: 5
})
export class PurgeCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const channel = message.channel as TextChannel;
    if (!channel.isTextBased() || channel.isDMBased()) {
      await announce(message, 'Only works in text channels.');
      return;
    }

    const countRaw = await args.pick('string').catch(() => null);
    const count = countRaw ? Number.parseInt(countRaw, 10) : NaN;
    if (!Number.isFinite(count) || count < 1 || count > 100) {
      await announce(message, 'Provide a number between 1 and 100.');
      return;
    }

    const filterUser = await args.pick('user').catch(() => null);

    // delete the command message first
    await message.delete().catch(() => null);

    const fetched = await channel.messages.fetch({ limit: 100 });
    const twoWeeks = Date.now() - 14 * 24 * 60 * 60 * 1000;
    let toDelete = [...fetched.values()].filter((m) => m.createdTimestamp > twoWeeks);

    if (filterUser) {
      toDelete = toDelete.filter((m) => m.author.id === filterUser.id);
    }

    toDelete = toDelete.slice(0, count);
    if (toDelete.length === 0) {
      await channel.send('No messages to delete (or all older than 14 days).').then((m) => {
        setTimeout(() => void m.delete().catch(() => null), 4000);
      });
      return;
    }

    const deleted = await channel.bulkDelete(toDelete, true);
    const notice = await channel.send(`Deleted **${deleted.size}** message(s).`);
    setTimeout(() => void notice.delete().catch(() => null), 4000);
  }
}
