import { AutomodWord, type WordSeverity } from '../../models/AutomodWord.js';

interface CachedWord {
  word: string;
  severity: WordSeverity;
  regex: RegExp;
}

let cache: CachedWord[] = [];
let loaded = false;

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function loadWordFilter(): Promise<void> {
  const docs = await AutomodWord.find({}).lean();
  cache = docs.map((d) => ({
    word: d.word,
    severity: d.severity as WordSeverity,
    regex: new RegExp(`\\b${escapeRegExp(d.word)}\\b`, 'i')
  }));
  loaded = true;
}

export async function ensureLoaded(): Promise<void> {
  if (!loaded) await loadWordFilter();
}

export function matchWord(content: string): { word: string; severity: WordSeverity } | null {
  for (const entry of cache) {
    if (entry.regex.test(content)) {
      return { word: entry.word, severity: entry.severity };
    }
  }
  return null;
}

export async function addWord(word: string, severity: WordSeverity, addedBy: string): Promise<void> {
  await AutomodWord.findOneAndUpdate(
    { word: word.toLowerCase() },
    { word: word.toLowerCase(), severity, addedBy, createdAt: new Date() },
    { upsert: true }
  );
  await loadWordFilter();
}

export async function removeWord(word: string): Promise<boolean> {
  const result = await AutomodWord.deleteOne({ word: word.toLowerCase() });
  if (result.deletedCount) await loadWordFilter();
  return (result.deletedCount ?? 0) > 0;
}

export function getCachedWords(): CachedWord[] {
  return cache;
}
