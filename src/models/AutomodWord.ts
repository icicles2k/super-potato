import { Schema, model, type InferSchemaType } from 'mongoose';

export const WORD_SEVERITIES = ['FILTERED', 'SEVERE'] as const;
export type WordSeverity = (typeof WORD_SEVERITIES)[number];

const AutomodWordSchema = new Schema(
  {
    word: { type: String, required: true, unique: true },
    severity: { type: String, default: 'FILTERED', enum: WORD_SEVERITIES },
    addedBy: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  {
    collection: 'automodwords',
    versionKey: false
  }
);

export type AutomodWordDoc = InferSchemaType<typeof AutomodWordSchema>;

export const AutomodWord = model('AutomodWord', AutomodWordSchema);
