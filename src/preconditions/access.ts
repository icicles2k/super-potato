import { Precondition, type PreconditionContext } from '@sapphire/framework';
import type { Message } from 'discord.js';
import { consumeCooldown } from '../lib/database/redis.js';
import { isOwner, isStaff } from '../lib/permissions.js';

export const OWNER_ONLY_IDENTIFIER = 'ownerOnly';
export const STAFF_ONLY_IDENTIFIER = 'staffOnly';
export const COOLDOWN_IDENTIFIER = 'redisCooldown';

export interface CooldownErrorContext {
  remainingMs: number;
}

export class OwnerOnlyPrecondition extends Precondition {
  public constructor(context: Precondition.LoaderContext) {
    super(context, { name: 'OwnerOnly' });
  }

  public override messageRun(message: Message) {
    return isOwner(message.author.id)
      ? this.ok()
      : this.error({ identifier: OWNER_ONLY_IDENTIFIER });
  }
}

export class StaffOnlyPrecondition extends Precondition {
  public constructor(context: Precondition.LoaderContext) {
    super(context, { name: 'StaffOnly' });
  }

  public override messageRun(message: Message) {
    if (!message.member) return this.error({ identifier: STAFF_ONLY_IDENTIFIER });
    return isStaff(message.member)
      ? this.ok()
      : this.error({ identifier: STAFF_ONLY_IDENTIFIER });
  }
}

export class RedisCooldownPrecondition extends Precondition {
  public constructor(context: Precondition.LoaderContext) {
    super(context, { name: 'RedisCooldown' });
  }

  public override async messageRun(
    message: Message,
    _command: unknown,
    context: PreconditionContext & { seconds?: number }
  ) {
    const seconds = context.seconds ?? 3;
    const key = `${message.author.id}:${(context as { name?: string }).name ?? 'cmd'}`;
    const remaining = await consumeCooldown(key, seconds);
    if (remaining > 0) {
      return this.error({
        identifier: COOLDOWN_IDENTIFIER,
        context: { remainingMs: remaining } satisfies CooldownErrorContext
      });
    }
    return this.ok();
  }
}

void OwnerOnlyPrecondition;
void StaffOnlyPrecondition;
void RedisCooldownPrecondition;
