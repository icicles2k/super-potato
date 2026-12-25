import { ApplyOptions } from '@sapphire/decorators';
import type { Args } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { LifeguardCommand } from '../../lib/structures/LifeguardCommand.js';
import {
  listModules,
  isModuleEnabled,
  setModuleEnabled,
  type AutomodModule
} from '../../lib/automod/automodSettings.js';
import { announce } from '../../lib/moderation/targets.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'automods',
  description: 'Toggle or list automod modules.',
  category: 'manager',
  usage: '[module] [on|off]',
  staffOnly: true,
  cooldownSeconds: 3
})
export class AutomodsCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const module = (await args.pick('string').catch(() => null))?.toLowerCase() as
      | AutomodModule
      | null;
    const modules = listModules();

    if (!module) {
      const lines = await Promise.all(
        modules.map(async (m) => {
          const on = await isModuleEnabled(message.guild!.id, m);
          return `• **${m}**: ${on ? 'on' : 'off'}`;
        })
      );
      await announce(message, `Automod modules:\n${lines.join('\n')}`);
      return;
    }

    if (!modules.includes(module)) {
      await announce(message, `Unknown module. Available: ${modules.join(', ')}`);
      return;
    }

    const state = (await args.pick('string').catch(() => null))?.toLowerCase();
    if (state !== 'on' && state !== 'off') {
      const on = await isModuleEnabled(message.guild!.id, module);
      await announce(message, `**${module}** is currently **${on ? 'on' : 'off'}**.`);
      return;
    }

    await setModuleEnabled(message.guild!.id, module, state === 'on');
    await announce(message, `**${module}** is now **${state}**.`);
  }
}
