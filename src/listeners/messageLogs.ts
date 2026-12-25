import { Listener } from '@sapphire/framework';
import {
  EmbedBuilder,
  type Message,
  type PartialMessage,
  type ReadonlyCollection,
  type Snowflake
} from 'discord.js';
import { Colors } from '../lib/constants.js';
import { env } from '../lib/env.js';
import { truncate } from '../lib/utils.js';

type AnyMessage = Message | PartialMessage;

function isCommand(message: AnyMessage): boolean {
  return (message.content ?? '').toLowerCase().startsWith(env.prefix.toLowerCase());
}

function shouldLog(message: AnyMessage): boolean {
  if (!env.messageLogChannelId || !message.guildId) return false;
  if (message.author?.bot || message.webhookId || message.system) return false;
  return !isCommand(message);
}

async function send(message: AnyMessage, embed: EmbedBuilder): Promise<void> {
  if (!env.messageLogChannelId) return;
  const channel = await message.client.channels.fetch(env.messageLogChannelId).catch(() => null);
  if (channel?.isSendable()) {
    await channel.send({ embeds: [embed], allowedMentions: { parse: [] } }).catch(() => null);
  }
}

function author(message: AnyMessage): string {
  return message.author
    ? `<@${message.author.id}> (${message.author.username}, \`${message.author.id}\`)`
    : 'Unknown author';
}

const attachmentList = (message: AnyMessage) =>
  [...message.attachments.values()].map((file) => file.name ?? file.url).join(', ');

export class MessageUpdateListener extends Listener {
  public constructor(context: Listener.LoaderContext) {
    super(context, { event: 'messageUpdate' });
  }

  public override async run(before: AnyMessage, after: AnyMessage) {
    if (!shouldLog(after)) return;
    if (before.content === after.content || after.content === null) return;

    const embed = new EmbedBuilder()
      .setColor(Colors.warn)
      .setTitle('Message edited')
      .setURL(after.url ?? undefined)
      .addFields(
        { name: 'Author', value: author(after), inline: true },
        { name: 'Channel', value: `<#${after.channelId}>`, inline: true },
        {
          name: 'Before',
          value: before.content
            ? truncate(before.content, 1000)
            : '*Not available (sent before bot started)*'
        },
        { name: 'After', value: truncate(after.content || '*empty*', 1000) }
      )
      .setFooter({ text: `Message ID: ${after.id}` })
      .setTimestamp();

    await send(after, embed);
  }
}

export class MessageDeleteListener extends Listener {
  public constructor(context: Listener.LoaderContext) {
    super(context, { event: 'messageDelete' });
  }

  public override async run(message: AnyMessage) {
    if (!shouldLog(message)) return;

    const files = attachmentList(message);
    const embed = new EmbedBuilder()
      .setColor(Colors.error)
      .setTitle('Message deleted')
      .addFields(
        { name: 'Author', value: author(message), inline: true },
        { name: 'Channel', value: `<#${message.channelId}>`, inline: true },
        {
          name: 'Content',
          value: message.content ? truncate(message.content, 1000) : '*empty or unavailable*'
        }
      )
      .setFooter({ text: `Message ID: ${message.id}` })
      .setTimestamp();

    if (files) embed.addFields({ name: 'Attachments', value: truncate(files, 1000) });

    await send(message, embed);
  }
}

export class MessageBulkDeleteListener extends Listener {
  public constructor(context: Listener.LoaderContext) {
    super(context, { event: 'messageDeleteBulk' });
  }

  public override async run(
    messages: ReadonlyCollection<Snowflake, Message | PartialMessage>,
    channel: { id: string; client: Message['client'] }
  ) {
    if (!env.messageLogChannelId) return;

    const embed = new EmbedBuilder()
      .setColor(Colors.error)
      .setTitle('Bulk message delete')
      .addFields(
        { name: 'Channel', value: `<#${channel.id}>`, inline: true },
        { name: 'Count', value: String(messages.size), inline: true }
      )
      .setTimestamp();

    const ch = await channel.client.channels.fetch(env.messageLogChannelId).catch(() => null);
    if (ch?.isSendable()) {
      await ch.send({ embeds: [embed], allowedMentions: { parse: [] } }).catch(() => null);
    }
  }
}
