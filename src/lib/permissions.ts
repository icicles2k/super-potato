import type { GuildMember } from 'discord.js';
import { env } from './env.js';

export function isOwner(userId: string): boolean {
  return env.ownerIds.includes(userId);
}

export function isSenior(member: GuildMember): boolean {
  return isOwner(member.id) || env.seniorStaffIds.includes(member.id);
}

export function isStaff(member: GuildMember): boolean {
  return (
    isSenior(member) ||
    env.staffIds.includes(member.id) ||
    env.trialStaffIds.includes(member.id)
  );
}

export function isTrial(member: GuildMember): boolean {
  return !isSenior(member) && env.trialStaffIds.includes(member.id);
}
