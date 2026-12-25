import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import { createInfraction } from '../../lib/moderation/infractions.js';
import { actorFromUser } from '../../lib/moderation/actions.js';
import { baseModEmbed, sendToModLog } from '../../lib/moderation/modlog.js';
import {
  getExecutor,
  pickMember,
  pickReason,
  announce
} from '../../lib/moderation/targets.js';
import { Colors } from '../../lib/constants.js';
import { isStaff } from '../../lib/permissions.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'note',
  description: 'Add a private staff note on a member (not a warn).',
  category: 'moderation',
  usage: '<member> <note>',
  staffOnly: true,
  cooldownSeconds: 2
})
export class NoteCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    if (!isStaff(executor)) {
      await announce(message, 'Staff only.');
      return;
    }
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Mention a member.');
      return;
    }
    const reason = await pickReason(args);
    if (reason === 'No reason provided.') {
      await announce(message, 'A note body is required.');
      return;
    }

    const actor = actorFromUser(message.author);
    const infraction = await createInfraction({
      guildId: message.guild!.id,
      type: 'NOTE',
      userId: member.id,
      username: member.user.tag,
      moderatorId: actor.id,
      moderatorName: actor.tag,
      reason
    });

    await sendToModLog(
      message.guild!,
      baseModEmbed({
        title: 'Note',
        color: Colors.info,
        target: member.user,
        moderator: message.author,
        reason,
        caseId: infraction._id
      })
    );

    await announce(message, `Note added for **${member.user.tag}**. Case \`${infraction._id}\`.`);
  }
}
