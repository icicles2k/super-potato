import { Schema, model, type InferSchemaType } from 'mongoose';

const AutomodSettingSchema = new Schema(
  {
    guildId: { type: String, required: true },
    module: { type: String, required: true },
    enabled: { type: Boolean, default: true }
  },
  {
    collection: 'automodsettings',
    versionKey: false
  }
);

AutomodSettingSchema.index({ guildId: 1, module: 1 }, { unique: true });

export type AutomodSettingDoc = InferSchemaType<typeof AutomodSettingSchema>;

export const AutomodSetting = model('AutomodSetting', AutomodSettingSchema);
