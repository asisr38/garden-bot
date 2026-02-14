import type { Reading, Rule } from '@garden-bot/shared';

import type { AppContext } from '../types';

import { findTriggeredRules } from './rule-engine';

interface ReadingProcessResult {
  reading: Reading;
  triggeredRules: Rule[];
}

export const ingestReading = async (
  context: AppContext,
  input: Omit<Reading, 'id' | 'timestamp'> & { timestamp?: string },
): Promise<ReadingProcessResult> => {
  const device = await context.repository.getDeviceById(input.deviceId);
  if (!device) {
    const error = new Error('Device not found');
    (error as Error & { statusCode?: number }).statusCode = 404;
    throw error;
  }

  const reading = await context.repository.createReading(input);
  const rules = await context.repository.listRules({ enabled: true });
  const triggeredRules = findTriggeredRules(rules, reading);

  await context.repository.createEventLog({
    level: 'info',
    message: `Reading ingested: ${reading.metric}=${reading.value}${reading.unit}`,
    source: 'device',
    entityType: 'reading',
    entityId: reading.id,
    metadata: {
      deviceId: reading.deviceId,
      metric: reading.metric,
    },
  });

  for (const rule of triggeredRules) {
    await context.repository.createEventLog({
      level: 'warn',
      message: `Rule triggered: ${rule.name}`,
      source: 'rule_engine',
      entityType: 'rule',
      entityId: rule.id,
      metadata: {
        readingId: reading.id,
        metric: reading.metric,
        value: reading.value,
      },
    });
  }

  context.wsHub.broadcast({ type: 'reading:new', data: reading });

  if (triggeredRules.length > 0) {
    context.wsHub.broadcast({ type: 'rule:triggered', data: triggeredRules });
  }

  return {
    reading,
    triggeredRules,
  };
};
