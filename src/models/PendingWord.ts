import { Schema, model, type InferSchemaType } from 'mongoose';
import { WORD_SEVERITIES, type WordSeverity } from './AutomodWord.js';

const PendingWordSchema = new Schema(
  {
    _id: { type: String, required: true },
    guildId: { type: String, required: true, index: true },
    word: { type: String, required: true },
    severity: { type: String, default: 'FILTERED', enum: WORD_SEVERITIES },
    suggestedBy: { type: String, required: true },
    suggestedByName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  {
    collection: 'pendingwords',
    versionKey: false
  }
);

export type PendingWordDoc = InferSchemaType<typeof PendingWordSchema> & {
  _id: string;
  severity: WordSeverity;
};

export const PendingWord = model('PendingWord', PendingWordSchema);
