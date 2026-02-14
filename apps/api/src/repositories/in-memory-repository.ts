import { randomUUID } from 'node:crypto';

import type {
  ActionRequest,
  ActionResult,
  DashboardSnapshot,
  Device,
  EventLog,
  LogQuery,
  Reading,
  ReadingQuery,
  Rule,
  RuleQuery,
} from '@garden-bot/shared';

import type { Repository } from './types';

const nowIso = (): string => new Date().toISOString();

const inRange = (value: string, from?: string, to?: string): boolean => {
  if (from && value < from) {
    return false;
  }

  if (to && value > to) {
    return false;
  }

  return true;
};

export class InMemoryRepository implements Repository {
  private devices = new Map<string, Device>();
  private readings = new Map<string, Reading>();
  private rules = new Map<string, Rule>();
  private logs = new Map<string, EventLog>();
  private actions = new Map<string, ActionResult>();

  constructor(seed: { devices?: Device[]; readings?: Reading[]; rules?: Rule[]; logs?: EventLog[] } = {}) {
    seed.devices?.forEach((device) => this.devices.set(device.id, device));
    seed.readings?.forEach((reading) => this.readings.set(reading.id, reading));
    seed.rules?.forEach((rule) => this.rules.set(rule.id, rule));
    seed.logs?.forEach((log) => this.logs.set(log.id, log));
  }

  async listDevices(): Promise<Device[]> {
    return Array.from(this.devices.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  async getDeviceById(id: string): Promise<Device | null> {
    return this.devices.get(id) ?? null;
  }

  async createDevice(input: Omit<Device, 'id' | 'createdAt' | 'updatedAt'>): Promise<Device> {
    const timestamp = nowIso();
    const device: Device = {
      id: randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
      ...input,
    };

    this.devices.set(device.id, device);
    return device;
  }

  async updateDevice(
    id: string,
    input: Partial<Omit<Device, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Device | null> {
    const existing = this.devices.get(id);
    if (!existing) {
      return null;
    }

    const updated: Device = {
      ...existing,
      ...input,
      updatedAt: nowIso(),
    };
    this.devices.set(id, updated);
    return updated;
  }

  async deleteDevice(id: string): Promise<boolean> {
    return this.devices.delete(id);
  }

  async listRules(query?: RuleQuery): Promise<Rule[]> {
    const rules = Array.from(this.rules.values());

    return rules
      .filter((rule) => {
        if (typeof query?.enabled === 'boolean' && rule.enabled !== query.enabled) {
          return false;
        }
        if (query?.deviceId && rule.deviceId !== query.deviceId) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async getRuleById(id: string): Promise<Rule | null> {
    return this.rules.get(id) ?? null;
  }

  async createRule(input: Omit<Rule, 'id' | 'createdAt' | 'updatedAt'>): Promise<Rule> {
    const timestamp = nowIso();
    const rule: Rule = {
      id: randomUUID(),
      createdAt: timestamp,
      updatedAt: timestamp,
      ...input,
    };

    this.rules.set(rule.id, rule);
    return rule;
  }

  async updateRule(
    id: string,
    input: Partial<Omit<Rule, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Rule | null> {
    const existing = this.rules.get(id);
    if (!existing) {
      return null;
    }

    const updated: Rule = {
      ...existing,
      ...input,
      updatedAt: nowIso(),
    };
    this.rules.set(id, updated);
    return updated;
  }

  async deleteRule(id: string): Promise<boolean> {
    return this.rules.delete(id);
  }

  async createReading(
    input: Omit<Reading, 'id' | 'timestamp'> & { timestamp?: string },
  ): Promise<Reading> {
    const reading: Reading = {
      id: randomUUID(),
      timestamp: input.timestamp ?? nowIso(),
      deviceId: input.deviceId,
      metric: input.metric,
      value: input.value,
      unit: input.unit,
    };

    this.readings.set(reading.id, reading);
    return reading;
  }

  async listReadings(query?: ReadingQuery): Promise<Reading[]> {
    const list = Array.from(this.readings.values())
      .filter((reading) => {
        if (query?.deviceId && reading.deviceId !== query.deviceId) {
          return false;
        }

        if (query?.metric && reading.metric !== query.metric) {
          return false;
        }

        if (!inRange(reading.timestamp, query?.from, query?.to)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    if (query?.limit) {
      return list.slice(0, query.limit);
    }

    return list;
  }

  async listLatestReadings(limit: number): Promise<Reading[]> {
    return Array.from(this.readings.values())
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
      .slice(0, limit);
  }

  async createEventLog(
    input: Omit<EventLog, 'id' | 'timestamp'> & { timestamp?: string },
  ): Promise<EventLog> {
    const log: EventLog = {
      id: randomUUID(),
      timestamp: input.timestamp ?? nowIso(),
      level: input.level,
      message: input.message,
      source: input.source,
      entityId: input.entityId,
      entityType: input.entityType,
      metadata: input.metadata,
    };

    this.logs.set(log.id, log);
    return log;
  }

  async listEventLogs(query?: LogQuery): Promise<EventLog[]> {
    const list = Array.from(this.logs.values())
      .filter((log) => {
        if (query?.level && log.level !== query.level) {
          return false;
        }
        if (query?.source && log.source !== query.source) {
          return false;
        }
        return true;
      })
      .sort((a, b) => b.timestamp.localeCompare(a.timestamp));

    if (query?.limit) {
      return list.slice(0, query.limit);
    }

    return list;
  }

  async createActionResult(request: ActionRequest): Promise<ActionResult> {
    const action: ActionResult = {
      id: randomUUID(),
      status: 'accepted',
      requestedAt: nowIso(),
      request,
    };

    this.actions.set(action.id, action);
    return action;
  }

  async getDashboardSnapshot(): Promise<DashboardSnapshot> {
    const devices = await this.listDevices();
    const latestReadings = await this.listLatestReadings(30);
    const rules = await this.listRules();
    const recentLogs = await this.listEventLogs({ limit: 30 });

    return {
      devices,
      latestReadings,
      rules,
      recentLogs,
    };
  }
}
