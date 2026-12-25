import { Schema, model, type InferSchemaType } from 'mongoose';

/**
 * Separate schema for filestrikes (staff file strikes).
 * Distinct from regular Infraction / StaffStrike collections.
 */
const FileStrikeSchema = new Schema(
  {
    _id: { type: String, required: true },
    guildId: { type: String, required: true, index: true },
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    issuerId: { type: String, required: true },
    issuerName: { type: String, required: true },
    reason: { type: String, required: true },
    cleared: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  },
  {
    collection: 'filestrikes',
    versionKey: false
  }
);

FileStrikeSchema.index({ guildId: 1, userId: 1 });

export type FileStrikeDoc = InferSchemaType<typeof FileStrikeSchema> & { _id: string };

export const FileStrike = model('FileStrike', FileStrikeSchema);
