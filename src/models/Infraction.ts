import { Schema, model, type InferSchemaType } from 'mongoose';

export const INFRACTION_TYPES = [
  'WARN',
  'NOTE',
  'TIMEOUT',
  'UNTIMEOUT',
  'BAN',
  'UNBAN',
  'KICK'
] as const;

export type InfractionType = (typeof INFRACTION_TYPES)[number];

export const INFRACTION_SOURCES = ['MANUAL', 'AUTOMOD'] as const;
export type InfractionSource = (typeof INFRACTION_SOURCES)[number];

const InfractionSchema = new Schema(
  {
    _id: { type: String, required: true }, // snowflake-style case id
    guildId: { type: String, required: true, index: true },
    type: { type: String, required: true, enum: INFRACTION_TYPES },
    source: { type: String, default: 'MANUAL', enum: INFRACTION_SOURCES },
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    moderatorId: { type: String, required: true },
    moderatorName: { type: String, required: true },
    reason: { type: String, required: true },
    content: { type: String }, // offending message (automod only)
    durationMs: { type: Number }, // timeout length
    endsAt: { type: Date },
    endNotified: { type: Boolean, default: false },
    issuedAt: { type: Date, default: Date.now },
    expiresAt: { type: Date } // null = never expires for escalation/count
  },
  {
    collection: 'infractions',
    versionKey: false
  }
);

InfractionSchema.index({ guildId: 1, userId: 1 });
InfractionSchema.index({ expiresAt: 1 });
InfractionSchema.index({ type: 1, endsAt: 1, endNotified: 1 });

export type InfractionDoc = InferSchemaType<typeof InfractionSchema> & { _id: string };

export const Infraction = model('Infraction', InfractionSchema);
