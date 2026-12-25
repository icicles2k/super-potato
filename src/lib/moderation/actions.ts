import {
  type Guild,
  type GuildMember,
  type User,
  PermissionFlagsBits
} from 'discord.js';
import { createInfraction } from './infractions.js';
import { baseModEmbed, sendToModLog } from './modlog.js';
import { Colors, MAX_TIMEOUT_MS } from '../constants.js';
import { formatDuration } from '../utils.js';

export interface Actor {
  id: string;
  tag: string;
}

export function actorFromUser(user: User): Actor {
  return { id: user.id, tag: user.tag };
}

interface BaseOpts {
  guild: Guild;
  actor: Actor;
  reason: string;
}

export async function warnMember(
  member: GuildMember,
  opts: BaseOpts & { expiresInDays?: number; content?: string; source?: 'MANUAL' | 'AUTOMOD' }
) {
  const expiresAt =
    opts.expiresInDays != null
      ? new Date(Date.now() + opts.expiresInDays * 24 * 60 * 60 * 1000)
      : undefined;

  const infraction = await createInfraction({
    guildId: opts.guild.id,
    type: 'WARN',
    source: opts.source ?? 'MANUAL',
    userId: member.id,
    username: member.user.tag,
    moderatorId: opts.actor.id,
    moderatorName: opts.actor.tag,
    reason: opts.reason,
    content: opts.content,
    expiresAt
  });

  const embed = baseModEmbed({
    title: 'Warning',
    color: Colors.warn,
    target: member.user,
    moderator: { id: opts.actor.id, tag: opts.actor.tag } as User,
    reason: opts.reason,
    caseId: infraction._id
  });
  await sendToModLog(opts.guild, embed);

  return infraction;
}

export async function timeoutMember(
  member: GuildMember,
  opts: BaseOpts & { durationMs: number; content?: string; source?: 'MANUAL' | 'AUTOMOD' }
) {
  const durationMs = Math.min(opts.durationMs, MAX_TIMEOUT_MS);
  const endsAt = new Date(Date.now() + durationMs);

  await member.timeout(durationMs, opts.reason);

  const infraction = await createInfraction({
    guildId: opts.guild.id,
    type: 'TIMEOUT',
    source: opts.source ?? 'MANUAL',
    userId: member.id,
    username: member.user.tag,
    moderatorId: opts.actor.id,
    moderatorName: opts.actor.tag,
    reason: opts.reason,
    content: opts.content,
    durationMs,
    endsAt
  });

  const embed = baseModEmbed({
    title: 'Timeout',
    color: Colors.warn,
    target: member.user,
    moderator: { id: opts.actor.id, tag: opts.actor.tag } as User,
    reason: opts.reason,
    caseId: infraction._id,
    extra: { Duration: formatDuration(durationMs) }
  });
  await sendToModLog(opts.guild, embed);

  return infraction;
}

export async function removeTimeout(
  member: GuildMember,
  opts: BaseOpts
) {
  await member.timeout(null, opts.reason);

  const infraction = await createInfraction({
    guildId: opts.guild.id,
    type: 'UNTIMEOUT',
    userId: member.id,
    username: member.user.tag,
    moderatorId: opts.actor.id,
    moderatorName: opts.actor.tag,
    reason: opts.reason
  });

  const embed = baseModEmbed({
    title: 'Timeout Removed',
    color: Colors.success,
    target: member.user,
    moderator: { id: opts.actor.id, tag: opts.actor.tag } as User,
    reason: opts.reason,
    caseId: infraction._id
  });
  await sendToModLog(opts.guild, embed);

  return infraction;
}

export async function kickMember(member: GuildMember, opts: BaseOpts) {
  await member.kick(opts.reason);

  const infraction = await createInfraction({
    guildId: opts.guild.id,
    type: 'KICK',
    userId: member.id,
    username: member.user.tag,
    moderatorId: opts.actor.id,
    moderatorName: opts.actor.tag,
    reason: opts.reason
  });

  const embed = baseModEmbed({
    title: 'Kick',
    color: Colors.error,
    target: member.user,
    moderator: { id: opts.actor.id, tag: opts.actor.tag } as User,
    reason: opts.reason,
    caseId: infraction._id
  });
  await sendToModLog(opts.guild, embed);

  return infraction;
}

export async function banUser(
  guild: Guild,
  user: User,
  opts: BaseOpts & { deleteMessageSeconds?: number }
) {
  await guild.members.ban(user.id, {
    reason: opts.reason,
    deleteMessageSeconds: opts.deleteMessageSeconds ?? 0
  });

  const infraction = await createInfraction({
    guildId: guild.id,
    type: 'BAN',
    userId: user.id,
    username: user.tag,
    moderatorId: opts.actor.id,
    moderatorName: opts.actor.tag,
    reason: opts.reason
  });

  const embed = baseModEmbed({
    title: 'Ban',
    color: Colors.error,
    target: user,
    moderator: { id: opts.actor.id, tag: opts.actor.tag } as User,
    reason: opts.reason,
    caseId: infraction._id
  });
  await sendToModLog(guild, embed);

  return infraction;
}

export async function unbanUser(guild: Guild, userId: string, opts: BaseOpts & { username?: string }) {
  await guild.members.unban(userId, opts.reason);

  const infraction = await createInfraction({
    guildId: guild.id,
    type: 'UNBAN',
    userId,
    username: opts.username ?? userId,
    moderatorId: opts.actor.id,
    moderatorName: opts.actor.tag,
    reason: opts.reason
  });

  const embed = baseModEmbed({
    title: 'Unban',
    color: Colors.success,
    moderator: { id: opts.actor.id, tag: opts.actor.tag } as User,
    reason: opts.reason,
    caseId: infraction._id,
    extra: { 'User ID': userId }
  });
  await sendToModLog(guild, embed);

  return infraction;
}

export function canModerate(
  executor: GuildMember,
  target: GuildMember
): string | null {
  if (executor.id === target.id) return 'You cannot moderate yourself.';
  if (target.id === executor.guild.ownerId) return 'You cannot moderate the server owner.';
  if (target.roles.highest.position >= executor.roles.highest.position && !executor.permissions.has(PermissionFlagsBits.Administrator)) {
    return 'You cannot moderate a member with equal or higher roles.';
  }
  return null;
}
