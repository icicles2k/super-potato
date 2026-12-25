import { LogLevel, SapphireClient } from '@sapphire/framework';
import { GatewayIntentBits, Partials } from 'discord.js';
import { env } from './lib/env.js';
import { logger } from './lib/logging/logger.js';
import { connectMongo } from './lib/database/mongo.js';
import { redis } from './lib/database/redis.js';

const client = new SapphireClient({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Channel, Partials.Message],
  defaultPrefix: env.prefix,
  caseInsensitiveCommands: true,
  caseInsensitivePrefixes: true,
  loadMessageCommandListeners: true,
  loadDefaultErrorListeners: true,
  allowedMentions: { parse: ['users'], repliedUser: false },
  logger: { instance: logger, level: LogLevel.Info }
});

let shuttingDown = false;

async function shutdown(signal: string): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;
  logger.info(`Received ${signal}, shutting down...`);

  try {
    await client.destroy();
    await redis.quit();
  } finally {
    process.exit(0);
  }
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', reason);
});

process.on('uncaughtException', (error) => {
  logger.fatal('Uncaught exception, shutting down:', error);
  process.exit(1);
});

async function main(): Promise<void> {
  await connectMongo();
  logger.info('Connected to MongoDB.');
  await redis.ping();
  logger.info('Connected to Redis.');
  await client.login(env.token);
}

main().catch((error) => {
  logger.fatal('Bot could not start:', error);
  process.exit(1);
});
