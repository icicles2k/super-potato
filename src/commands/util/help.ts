import { ApplyOptions } from '@sapphire/decorators';
import { EmbedBuilder, type Message } from 'discord.js';
import type { Args } from '@sapphire/framework';
import { LifeguardCommand, type CommandCategory } from '../../lib/structures/LifeguardCommand.js';
import { Colors } from '../../lib/constants.js';
import { env } from '../../lib/env.js';

@ApplyOptions<LifeguardCommand.Options>({
  name: 'help',
  description: 'List commands or show help for one.',
  category: 'util',
  aliases: ['commands', 'cmds'],
  usage: '[command]',
  cooldownSeconds: 3
})
export class HelpCommand extends LifeguardCommand {
  public override async messageRun(message: Message, args: Args) {
    const name = await args.pick('string').catch(() => null);
    const store = this.container.stores.get('commands');

    if (name) {
      const cmd = store.get(name.toLowerCase()) as LifeguardCommand | undefined;
      if (!cmd || !(cmd instanceof LifeguardCommand)) {
        await message.reply('Unknown command.');
        return;
      }
      const embed = new EmbedBuilder()
        .setColor(Colors.info)
        .setTitle(`${env.prefix}${cmd.name}`)
        .setDescription(cmd.description)
        .addFields(
          { name: 'Category', value: cmd.helpCategory, inline: true },
          {
            name: 'Usage',
            value: cmd.usage ? `${env.prefix}${cmd.name} ${cmd.usage}` : `${env.prefix}${cmd.name}`,
            inline: true
          }
        );
      if (cmd.aliases.length) {
        embed.addFields({ name: 'Aliases', value: cmd.aliases.join(', ') });
      }
      if (cmd.staffOnly) embed.setFooter({ text: 'Staff only' });
      await message.reply({ embeds: [embed] });
      return;
    }

    const byCategory = new Map<CommandCategory, string[]>();
    for (const cmd of store.values()) {
      if (!(cmd instanceof LifeguardCommand)) continue;
      if (cmd.ownerOnly) continue;
      const list = byCategory.get(cmd.helpCategory) ?? [];
      list.push(`\`${cmd.name}\``);
      byCategory.set(cmd.helpCategory, list);
    }

    const embed = new EmbedBuilder()
      .setColor(Colors.info)
      .setTitle('Commands')
      .setDescription(`Prefix: \`${env.prefix}\` · Use \`${env.prefix}help <command>\` for details.`);

    for (const [cat, names] of byCategory) {
      embed.addFields({ name: cat, value: names.join(' ') });
    }

    await message.reply({ embeds: [embed] });
  }
}
