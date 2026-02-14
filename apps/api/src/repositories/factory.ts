import type { Device, EventLog, Reading, Rule } from '@garden-bot/shared';
import { randomUUID } from 'node:crypto';

import { env } from '../config/env';

import { InMemoryRepository } from './in-memory-repository';
import { SupabaseRepository } from './supabase-repository';
import type { Repository } from './types';

const nowIso = (): string => new Date().toISOString();

const createSeedDevices = (): Device[] => {
  const now = nowIso();

  return [
    {
      id: '11111111-1111-4111-8111-111111111111',
      name: 'Greenhouse Temp Sensor',
      type: 'temperature_sensor',
      location: 'Greenhouse A',
      status: 'online',
      metadata: { vendor: 'mock', model: 'TMP-1' },
      createdAt: now,
      updatedAt: now,
    },
    {
      id: '22222222-2222-4222-8222-222222222222',
      name: 'Soil Moisture Sensor',
      type: 'soil_moisture',
      location: 'Bed 3',
      status: 'online',
      metadata: { vendor: 'mock', model: 'SM-2' },
      createdAt: now,
      updatedAt: now,
    },
  ];
};

const createSeedRules = (): Rule[] => {
  const now = nowIso();

  return [
    {
      id: '33333333-3333-4333-8333-333333333333',
      name: 'High Temperature Alert',
      description: 'Triggers when greenhouse temp exceeds threshold.',
      deviceId: '11111111-1111-4111-8111-111111111111',
      enabled: true,
      condition: {
        metric: 'temperature',
        operator: '>',
        threshold: 33,
      },
      action: {
        type: 'notify',
        payload: { channel: 'dashboard' },
      },
      createdAt: now,
      updatedAt: now,
    },
  ];
};

const createSeedReadings = (): Reading[] => {
  const now = Date.now();

  return Array.from({ length: 12 }).map((_, index) => {
    const timestamp = new Date(now - (11 - index) * 60_000).toISOString();

    return {
      id: randomUUID(),
      deviceId: '11111111-1111-4111-8111-111111111111',
      metric: 'temperature',
      value: Number((24 + index * 0.8).toFixed(2)),
      unit: 'C',
      timestamp,
    };
  });
};

const createSeedLogs = (): EventLog[] => [
  {
    id: randomUUID(),
    level: 'info',
    message: 'API initialized with in-memory repository',
    source: 'api',
    timestamp: nowIso(),
  },
];

export const createRepository = (): Repository => {
  if (env.REPOSITORY_PROVIDER === 'supabase') {
    if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required for supabase provider');
    }

    return new SupabaseRepository({
      url: env.SUPABASE_URL,
      serviceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    });
  }

  return new InMemoryRepository({
    devices: createSeedDevices(),
    readings: createSeedReadings(),
    rules: createSeedRules(),
    logs: createSeedLogs(),
  });
};
