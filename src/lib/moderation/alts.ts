import { AltLink } from '../../models/AltLink.js';

/** Returns all alt user IDs linked to this user (both directions). */
export async function findAlts(guildId: string, userId: string): Promise<string[]> {
  const rows = await AltLink.find({
    guildId,
    $or: [{ userId }, { altId: userId }]
  }).lean();

  const ids = new Set<string>();
  for (const row of rows) {
    if (row.userId !== userId) ids.add(row.userId);
    if (row.altId !== userId) ids.add(row.altId);
  }
  return [...ids];
}

/** Link two accounts. Returns false if already linked. */
export async function linkAlts(
  guildId: string,
  userId: string,
  altId: string,
  createdBy: string
): Promise<boolean> {
  const a = userId < altId ? userId : altId;
  const b = userId < altId ? altId : userId;

  const existing = await AltLink.findOne({ guildId, userId: a, altId: b });
  if (existing) return false;

  await AltLink.create({ guildId, userId: a, altId: b, createdBy });
  return true;
}

export async function unlinkAlts(guildId: string, userId: string, altId: string): Promise<boolean> {
  const a = userId < altId ? userId : altId;
  const b = userId < altId ? altId : userId;
  const result = await AltLink.deleteOne({ guildId, userId: a, altId: b });
  return (result.deletedCount ?? 0) > 0;
}

export async function clearAlts(guildId: string, userId: string): Promise<number> {
  const result = await AltLink.deleteMany({
    guildId,
    $or: [{ userId }, { altId: userId }]
  });
  return result.deletedCount ?? 0;
}
