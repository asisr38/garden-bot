import { randomUUID } from 'node:crypto';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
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

interface SupabaseRepositoryOptions {
  url: string;
  serviceRoleKey: string;
}

const nowIso = (): string => new Date().toISOString();

const cleanUndefined = <T extends Record<string, unknown>>(value: T): T => {
  const entries = Object.entries(value).filter(([, field]) => field !== undefined);
  return Object.fromEntries(entries) as T;
};

export class SupabaseRepository implements Repository {
  private client: SupabaseClient;

  constructor(options: SupabaseRepositoryOptions) {
    this.client = createClient(options.url, options.serviceRoleKey, {
      auth: {
        persistSession: false,
      },
    });
  }

  async listDevices(): Promise<Device[]> {
    const { data, error } = await this.client.from('devices').select('*').order('name', { ascending: true });
    if (error) {
      throw new Error(`Failed to list devices: ${error.message}`);
    }
    return data as Device[];
  }

  async getDeviceById(id: string): Promise<Device | null> {
    const { data, error } = await this.client.from('devices').select('*').eq('id', id).maybeSingle();
    if (error) {
      throw new Error(`Failed to fetch device: ${error.message}`);
    }

    return (data as Device | null) ?? null;
  }

  async createDevice(input: Omit<Device, 'id' | 'createdAt' | 'updatedAt'>): Promise<Device> {
    const payload = {
      id: randomUUID(),
      ...input,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    const { data, error } = await this.client.from('devices').insert(payload).select('*').single();
    if (error) {
      throw new Error(`Failed to create device: ${error.message}`);
    }

    return data as Device;
  }

  async updateDevice(
    id: string,
    input: Partial<Omit<Device, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Device | null> {
    const payload = cleanUndefined({ ...input, updatedAt: nowIso() });

    const { data, error } = await this.client
      .from('devices')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to update device: ${error.message}`);
    }

    return (data as Device | null) ?? null;
  }

  async deleteDevice(id: string): Promise<boolean> {
    const { data, error } = await this.client.from('devices').delete().eq('id', id).select('id');
    if (error) {
      throw new Error(`Failed to delete device: ${error.message}`);
    }
    return (data?.length ?? 0) > 0;
  }

  async listRules(query?: RuleQuery): Promise<Rule[]> {
    let builder = this.client.from('rules').select('*').order('createdAt', { ascending: false });

    if (typeof query?.enabled === 'boolean') {
      builder = builder.eq('enabled', query.enabled);
    }

    if (query?.deviceId) {
      builder = builder.eq('deviceId', query.deviceId);
    }

    const { data, error } = await builder;
    if (error) {
      throw new Error(`Failed to list rules: ${error.message}`);
    }

    return data as Rule[];
  }

  async getRuleById(id: string): Promise<Rule | null> {
    const { data, error } = await this.client.from('rules').select('*').eq('id', id).maybeSingle();
    if (error) {
      throw new Error(`Failed to fetch rule: ${error.message}`);
    }

    return (data as Rule | null) ?? null;
  }

  async createRule(input: Omit<Rule, 'id' | 'createdAt' | 'updatedAt'>): Promise<Rule> {
    const payload = {
      id: randomUUID(),
      ...input,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };

    const { data, error } = await this.client.from('rules').insert(payload).select('*').single();
    if (error) {
      throw new Error(`Failed to create rule: ${error.message}`);
    }

    return data as Rule;
  }

  async updateRule(
    id: string,
    input: Partial<Omit<Rule, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Rule | null> {
    const payload = cleanUndefined({ ...input, updatedAt: nowIso() });
    const { data, error } = await this.client
      .from('rules')
      .update(payload)
      .eq('id', id)
      .select('*')
      .maybeSingle();

    if (error) {
      throw new Error(`Failed to update rule: ${error.message}`);
    }

    return (data as Rule | null) ?? null;
  }

  async deleteRule(id: string): Promise<boolean> {
    const { data, error } = await this.client.from('rules').delete().eq('id', id).select('id');
    if (error) {
      throw new Error(`Failed to delete rule: ${error.message}`);
    }

    return (data?.length ?? 0) > 0;
  }

  async createReading(
    input: Omit<Reading, 'id' | 'timestamp'> & { timestamp?: string },
  ): Promise<Reading> {
    const payload = {
      id: randomUUID(),
      timestamp: input.timestamp ?? nowIso(),
      deviceId: input.deviceId,
      metric: input.metric,
      value: input.value,
      unit: input.unit,
    };

    const { data, error } = await this.client.from('readings').insert(payload).select('*').single();
    if (error) {
      throw new Error(`Failed to create reading: ${error.message}`);
    }

    return data as Reading;
  }

  async listReadings(query?: ReadingQuery): Promise<Reading[]> {
    let builder = this.client.from('readings').select('*').order('timestamp', { ascending: false });

    if (query?.deviceId) {
      builder = builder.eq('deviceId', query.deviceId);
    }

    if (query?.metric) {
      builder = builder.eq('metric', query.metric);
    }

    if (query?.from) {
      builder = builder.gte('timestamp', query.from);
    }

    if (query?.to) {
      builder = builder.lte('timestamp', query.to);
    }

    if (query?.limit) {
      builder = builder.limit(query.limit);
    }

    const { data, error } = await builder;
    if (error) {
      throw new Error(`Failed to list readings: ${error.message}`);
    }

    return data as Reading[];
  }

  async listLatestReadings(limit: number): Promise<Reading[]> {
    const { data, error } = await this.client
      .from('readings')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) {
      throw new Error(`Failed to list latest readings: ${error.message}`);
    }

    return data as Reading[];
  }

  async createEventLog(
    input: Omit<EventLog, 'id' | 'timestamp'> & { timestamp?: string },
  ): Promise<EventLog> {
    const payload = {
      id: randomUUID(),
      timestamp: input.timestamp ?? nowIso(),
      level: input.level,
      message: input.message,
      source: input.source,
      entityType: input.entityType,
      entityId: input.entityId,
      metadata: input.metadata,
    };

    const { data, error } = await this.client.from('event_logs').insert(payload).select('*').single();
    if (error) {
      throw new Error(`Failed to create event log: ${error.message}`);
    }

    return data as EventLog;
  }

  async listEventLogs(query?: LogQuery): Promise<EventLog[]> {
    let builder = this.client.from('event_logs').select('*').order('timestamp', { ascending: false });

    if (query?.level) {
      builder = builder.eq('level', query.level);
    }

    if (query?.source) {
      builder = builder.eq('source', query.source);
    }

    if (query?.limit) {
      builder = builder.limit(query.limit);
    }

    const { data, error } = await builder;
    if (error) {
      throw new Error(`Failed to list logs: ${error.message}`);
    }

    return data as EventLog[];
  }

  async createActionResult(request: ActionRequest): Promise<ActionResult> {
    const result: ActionResult = {
      id: randomUUID(),
      status: 'accepted',
      requestedAt: nowIso(),
      request,
    };

    const { error } = await this.client.from('action_requests').insert({
      id: result.id,
      status: result.status,
      requestedAt: result.requestedAt,
      request,
    });

    if (error) {
      throw new Error(`Failed to persist action request: ${error.message}`);
    }

    return result;
  }

  async getDashboardSnapshot(): Promise<DashboardSnapshot> {
    const [devices, latestReadings, rules, recentLogs] = await Promise.all([
      this.listDevices(),
      this.listLatestReadings(30),
      this.listRules(),
      this.listEventLogs({ limit: 30 }),
    ]);

    return {
      devices,
      latestReadings,
      rules,
      recentLogs,
    };
  }
}
