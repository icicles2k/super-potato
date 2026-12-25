import type { Args } from '@sapphire/framework';
import type { GuildMember, Message, User } from 'discord.js';
import { canModerate, actorFromUser, type Actor } from './actions.js';
import { isStaff } from '../permissions.js';

export function getExecutor(message: Message): GuildMember {
  return message.member!;
}

export async function pickMember(
  message: Message,
  args: Args
): Promise<GuildMember | null> {
  const member = await args.pick('member').catch(() => null);
  if (member) return member;

  // fallback: first mentioned member
  const mentioned = message.mentions.members?.first();
  return mentioned ?? null;
}

export async function pickUser(args: Args): Promise<User | null> {
  return args.pick('user').catch(() => null);
}

export async function pickReason(args: Args, fallback = 'No reason provided.'): Promise<string> {
  const rest = await args.rest('string').catch(() => null);
  return (rest?.trim() || fallback).slice(0, 500);
}

export function assertCanModerate(
  executor: GuildMember,
  target: GuildMember
): void {
  if (!isStaff(executor)) throw new Error('You are not staff.');
  const err = canModerate(executor, target);
  if (err) throw new Error(err);
}

export function announce(message: Message, content: string): Promise<Message> {
  return message.reply({ content, allowedMentions: { parse: [] } });
}

export { actorFromUser, type Actor };
