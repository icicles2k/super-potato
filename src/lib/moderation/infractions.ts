import { Infraction, type InfractionType, type InfractionSource } from '../../models/Infraction.js';
import { generateId } from '../utils.js';
import { env } from '../env.js';

export interface CreateInfractionOpts {
  guildId: string;
  type: InfractionType;
  source?: InfractionSource;
  userId: string;
  username: string;
  moderatorId: string;
  moderatorName: string;
  reason: string;
  content?: string;
  durationMs?: number;
  endsAt?: Date;
  expiresAt?: Date | null;
}

export async function createInfraction(opts: CreateInfractionOpts) {
  const id = generateId(16);
  const doc = await Infraction.create({
    _id: id,
    guildId: opts.guildId,
    type: opts.type,
    source: opts.source ?? 'MANUAL',
    userId: opts.userId,
    username: opts.username,
    moderatorId: opts.moderatorId,
    moderatorName: opts.moderatorName,
    reason: opts.reason,
    content: opts.content,
    durationMs: opts.durationMs,
    endsAt: opts.endsAt,
    expiresAt: opts.expiresAt === null ? undefined : opts.expiresAt
  });
  return doc;
}

export async function countActiveWarns(guildId: string, userId: string): Promise<number> {
  const now = new Date();
  return Infraction.countDocuments({
    guildId,
    userId,
    type: 'WARN',
    $or: [{ expiresAt: null }, { expiresAt: { $gt: now } }, { expiresAt: { $exists: false } }]
  });
}

export async function getUserInfractions(
  guildId: string,
  userId: string,
  { includeExpired = false, limit = 25 } = {}
) {
  const filter: Record<string, unknown> = { guildId, userId };
  if (!includeExpired) {
    const now = new Date();
    filter.$or = [{ expiresAt: null }, { expiresAt: { $gt: now } }, { expiresAt: { $exists: false } }];
  }
  return Infraction.find(filter).sort({ issuedAt: -1 }).limit(limit).lean();
}

export async function getInfractionById(id: string) {
  return Infraction.findById(id).lean();
}

export async function deleteInfraction(id: string) {
  return Infraction.findByIdAndDelete(id);
}

export async function updateInfractionReason(id: string, reason: string) {
  return Infraction.findByIdAndUpdate(id, { reason }, { new: true });
}

/** Purge infractions older than retention policy. */
export async function purgeOldInfractions(): Promise<number> {
  const cutoff = new Date(Date.now() - env.retentionDays * 24 * 60 * 60 * 1000);
  const result = await Infraction.deleteMany({
    issuedAt: { $lt: cutoff },
    type: { $in: ['WARN', 'NOTE'] }
  });
  return result.deletedCount ?? 0;
}
