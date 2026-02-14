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
} from '@garden-bot/shared';
import type { z } from 'zod';

import {
  actionRequestSchema,
  deviceCreateSchema,
  readingCreateSchema,
  ruleCreateSchema,
  ruleUpdateSchema,
} from '@garden-bot/shared';

import { API_BASE_URL } from './config';

interface ApiEnvelope<T> {
  data: T;
}

const withQuery = (path: string, params: Record<string, string | number | undefined>): string => {
  const query = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) {
      query.set(key, String(value));
    }
  }

  const suffix = query.toString();
  return suffix ? `${path}?${suffix}` : path;
};

const request = async <T>(
  path: string,
  options: RequestInit = {},
): Promise<T> => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'content-type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string } | null;
    throw new Error(payload?.message ?? `Request failed (${response.status})`);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

export const api = {
  getOverview: async (): Promise<DashboardSnapshot> => {
    const response = await request<ApiEnvelope<DashboardSnapshot>>('/api/overview');
    return response.data;
  },
  getDevices: async (): Promise<Device[]> => {
    const response = await request<ApiEnvelope<Device[]>>('/api/devices');
    return response.data;
  },
  getDevice: async (id: string): Promise<Device> => {
    const response = await request<ApiEnvelope<Device>>(`/api/devices/${id}`);
    return response.data;
  },
  createDevice: async (payload: z.input<typeof deviceCreateSchema>): Promise<Device> => {
    const body = deviceCreateSchema.parse(payload);
    const response = await request<ApiEnvelope<Device>>('/api/devices', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  },
  getReadings: async (query: ReadingQuery = {}): Promise<Reading[]> => {
    const response = await request<ApiEnvelope<Reading[]>>(
      withQuery('/api/readings', {
        deviceId: query.deviceId,
        metric: query.metric,
        from: query.from,
        to: query.to,
        limit: query.limit,
      }),
    );

    return response.data;
  },
  postReading: async (payload: z.input<typeof readingCreateSchema>): Promise<Reading> => {
    const body = readingCreateSchema.parse(payload);
    const response = await request<ApiEnvelope<Reading>>('/api/readings', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  },
  getRules: async (enabled?: boolean): Promise<Rule[]> => {
    const response = await request<ApiEnvelope<Rule[]>>(
      withQuery('/api/rules', { enabled: enabled === undefined ? undefined : String(enabled) }),
    );
    return response.data;
  },
  createRule: async (payload: z.input<typeof ruleCreateSchema>): Promise<Rule> => {
    const body = ruleCreateSchema.parse(payload);
    const response = await request<ApiEnvelope<Rule>>('/api/rules', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  },
  updateRule: async (id: string, payload: z.input<typeof ruleUpdateSchema>): Promise<Rule> => {
    const body = ruleUpdateSchema.parse(payload);
    const response = await request<ApiEnvelope<Rule>>(`/api/rules/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
    return response.data;
  },
  getLogs: async (query: LogQuery = {}): Promise<EventLog[]> => {
    const response = await request<ApiEnvelope<EventLog[]>>(
      withQuery('/api/logs', {
        level: query.level,
        source: query.source,
        limit: query.limit,
      }),
    );
    return response.data;
  },
  postAction: async (payload: ActionRequest): Promise<ActionResult> => {
    const body = actionRequestSchema.parse(payload);
    const response = await request<ApiEnvelope<ActionResult>>('/api/actions', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.data;
  },
};
