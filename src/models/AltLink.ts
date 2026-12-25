import { Schema, model, type InferSchemaType } from 'mongoose';

const AltLinkSchema = new Schema(
  {
    guildId: { type: String, required: true },
    userId: { type: String, required: true },
    altId: { type: String, required: true },
    createdBy: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  {
    collection: 'altlinks',
    versionKey: false
  }
);

AltLinkSchema.index({ guildId: 1, userId: 1, altId: 1 }, { unique: true });
AltLinkSchema.index({ guildId: 1, altId: 1 });

export type AltLinkDoc = InferSchemaType<typeof AltLinkSchema>;

export const AltLink = model('AltLink', AltLinkSchema);
