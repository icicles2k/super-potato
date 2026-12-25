import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import {
  assertCanModerate,
  getExecutor,
  pickMember,
  announce
} from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'nickname',
  description: 'Change a member’s nickname (empty to reset).',
  category: 'moderation',
  aliases: ['nick', 'setnick'],
  usage: '<member> [nickname]',
  staffOnly: true,
  cooldownSeconds: 2
})
export class NicknameCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const executor = getExecutor(message);
    const member = await pickMember(message, args);
    if (!member) {
      await announce(message, 'Mention a member.');
      return;
    }
    assertCanModerate(executor, member);

    const nick = (await args.rest('string').catch(() => null))?.trim() ?? null;
    await member.setNickname(nick && nick.length > 0 ? nick.slice(0, 32) : null);
    await announce(
      message,
      nick
        ? `Nickname for **${member.user.tag}** set to **${nick.slice(0, 32)}**.`
        : `Nickname for **${member.user.tag}** reset.`
    );
  }
}
