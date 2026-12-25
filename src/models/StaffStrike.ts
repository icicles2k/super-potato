import { Schema, model, type InferSchemaType } from 'mongoose';

const StaffStrikeSchema = new Schema(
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
    collection: 'staffstrikes',
    versionKey: false
  }
);

StaffStrikeSchema.index({ guildId: 1, userId: 1 });

export type StaffStrikeDoc = InferSchemaType<typeof StaffStrikeSchema> & { _id: string };

export const StaffStrike = model('StaffStrike', StaffStrikeSchema);
