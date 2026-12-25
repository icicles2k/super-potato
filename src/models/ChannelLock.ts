import { Schema, model, type InferSchemaType } from 'mongoose';

const ChannelLockSchema = new Schema(
  {
    channelId: { type: String, required: true, unique: true },
    guildId: { type: String, required: true, index: true },
    previous: { type: String, required: true }, // "allow" | "neutral"
    lockedBy: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  {
    collection: 'channellocks',
    versionKey: false
  }
);

export type ChannelLockDoc = InferSchemaType<typeof ChannelLockSchema>;

export const ChannelLock = model('ChannelLock', ChannelLockSchema);
