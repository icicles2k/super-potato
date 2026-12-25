import { Schema, model, type InferSchemaType } from 'mongoose';

const AfkStatusSchema = new Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    reason: { type: String, required: true },
    since: { type: Date, default: Date.now }
  },
  {
    collection: 'afkstatuses',
    versionKey: false
  }
);

AfkStatusSchema.index({ guildId: 1, userId: 1 }, { unique: true });

export type AfkStatusDoc = InferSchemaType<typeof AfkStatusSchema>;

export const AfkStatus = model('AfkStatus', AfkStatusSchema);
