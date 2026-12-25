import { Listener } from '@sapphire/framework';
import { ActivityType } from 'discord.js';
import { PRESENCE_ACTIVITIES, PRESENCE_INTERVAL_MS } from '../lib/constants.js';
import { logger } from '../lib/logging/logger.js';
import { purgeOldInfractions } from '../lib/moderation/infractions.js';

export class ReadyListener extends Listener {
  private presenceIndex = 0;
  private presenceTimer?: NodeJS.Timeout;

  public constructor(context: Listener.LoaderContext) {
    super(context, { event: 'clientReady', once: true });
  }

  public override run() {
    const client = this.container.client;
    logger.info(`Logged in as ${client.user?.tag ?? 'unknown'}`);

    this.rotatePresence();
    this.presenceTimer = setInterval(() => this.rotatePresence(), PRESENCE_INTERVAL_MS);

    // background cleanup
    void purgeOldInfractions().then((n) => {
      if (n > 0) logger.info(`Purged ${n} old infractions`);
    });
  }

  private rotatePresence(): void {
    const activity = PRESENCE_ACTIVITIES[this.presenceIndex % PRESENCE_ACTIVITIES.length];
    this.presenceIndex += 1;
    void this.container.client.user?.setPresence({
      activities: [activity],
      status: 'online'
    });
  }
}
