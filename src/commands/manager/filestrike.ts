import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { FileStrike } from '../../models/FileStrike.js';
import { generateId } from '../../lib/utils.js';
import { pickMember, pickReason, announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'filestrike',
  description: 'Issue a filestrike (separate from regular infractions).',
  category: 'manager',
  usage: '<member> <reason>',
  staffOnly: true,
  cooldownSeconds: 3
})
export class FilestrikeCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Mention a member.');
      return;
    }
    const reason = await pickReason(args);
    if (reason === 'No reason provided.') {
      await announce(message, 'A reason is required for filestrikes.');
      return;
    }

    const id = generateId(16);
    await FileStrike.create({
      _id: id,
      guildId: message.guild!.id,
      userId: member.id,
      username: member.user.tag,
      issuerId: message.author.id,
      issuerName: message.author.tag,
      reason
    });

    await announce(
      message,
      `Filestrike issued to **${member.user.tag}**. ID \`${id}\`.`
    );
  }
}
