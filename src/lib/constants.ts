import { ActivityType, type ActivitiesOptions } from 'discord.js';

export const Colors = {
  error: 0xeb4034,
  warn: 0xfcd44f,
  success: 0x10b77f,
  info: 0xa4bf8d
} as const;

export const MAX_TIMEOUT_MS = 28 * 24 * 60 * 60 * 1000;
export const MAX_REASON_LENGTH = 500;
export const PRESENCE_INTERVAL_MS = 30_000;

const customStatus = (state: string): ActivitiesOptions => ({
  name: 'Custom Status',
  type: ActivityType.Custom,
  state
});

export const PRESENCE_ACTIVITIES: ActivitiesOptions[] = [
  customStatus('Watching over the server'),
  customStatus('Watching out for commands'),
  customStatus('Listening to commands')
];

export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
