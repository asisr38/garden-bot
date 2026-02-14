import type {
  ActionRequest,
  ActionResult,
  Device,
  EventLog,
  Reading,
  ReadingQuery,
  Rule,
} from '@garden-bot/shared';
import type { PropsWithChildren } from 'react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { z } from 'zod';
import {
  deviceCreateSchema,
  ruleCreateSchema,
  ruleUpdateSchema,
} from '@garden-bot/shared';

import { api } from '../lib/api';
import {
  cacheDevices,
  cacheReadings,
  cacheSyncMetadata,
  readCachedDevices,
  readCachedReadings,
  readSyncMetadata,
} from '../lib/indexed-db';
import { WS_URL } from '../lib/config';
import { createWebSocketClient } from '../lib/ws';

interface DashboardContextValue {
  devices: Device[];
  latestReadings: Reading[];
  rules: Rule[];
  recentLogs: EventLog[];
  loading: boolean;
  wsConnected: boolean;
  error: string | null;
  usingCachedData: boolean;
  lastSyncedAt: string | null;
  refreshSnapshot: () => Promise<void>;
  createDevice: (payload: z.input<typeof deviceCreateSchema>) => Promise<Device>;
  createRule: (payload: z.input<typeof ruleCreateSchema>) => Promise<Rule>;
  updateRule: (id: string, payload: z.input<typeof ruleUpdateSchema>) => Promise<Rule>;
  fetchDevice: (id: string) => Promise<Device>;
  fetchReadings: (query: ReadingQuery) => Promise<Reading[]>;
  fetchLogs: (limit?: number, level?: EventLog['level']) => Promise<EventLog[]>;
  sendAction: (payload: ActionRequest) => Promise<ActionResult>;
}

const DashboardContext = createContext<DashboardContextValue | undefined>(undefined);

const filterReadings = (readings: Reading[], query: ReadingQuery): Reading[] => {
  return readings
    .filter((reading) => {
      if (query.deviceId && reading.deviceId !== query.deviceId) {
        return false;
      }
      if (query.metric && reading.metric !== query.metric) {
        return false;
      }
      if (query.from && reading.timestamp < query.from) {
        return false;
      }
      if (query.to && reading.timestamp > query.to) {
        return false;
      }
      return true;
    })
    .slice(0, query.limit ?? 100);
};

export const DashboardProvider = ({ children }: PropsWithChildren): JSX.Element => {
  const [devices, setDevices] = useState<Device[]>([]);
  const [latestReadings, setLatestReadings] = useState<Reading[]>([]);
  const [rules, setRules] = useState<Rule[]>([]);
  const [recentLogs, setRecentLogs] = useState<EventLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [wsConnected, setWsConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [usingCachedData, setUsingCachedData] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const persistCache = useCallback(async (nextDevices: Device[], nextReadings: Reading[], syncedAt: string) => {
    await Promise.all([
      cacheDevices(nextDevices),
      cacheReadings(nextReadings),
      cacheSyncMetadata({ lastSyncedAt: syncedAt }),
    ]);
  }, []);

  const refreshSnapshot = useCallback(async () => {
    try {
      setError(null);
      const snapshot = await api.getOverview();
      const syncedAt = new Date().toISOString();

      setDevices(snapshot.devices);
      setLatestReadings(snapshot.latestReadings);
      setRules(snapshot.rules);
      setRecentLogs(snapshot.recentLogs);
      setUsingCachedData(false);
      setLastSyncedAt(syncedAt);

      void persistCache(snapshot.devices, snapshot.latestReadings, syncedAt).catch(() => undefined);
    } catch (reason) {
      let cachedDevices: Device[] | null = null;
      let cachedReadings: Reading[] | null = null;
      let syncMeta: { lastSyncedAt: string } | null = null;

      try {
        [cachedDevices, cachedReadings, syncMeta] = await Promise.all([
          readCachedDevices(),
          readCachedReadings(),
          readSyncMetadata(),
        ]);
      } catch {
        cachedDevices = null;
        cachedReadings = null;
        syncMeta = null;
      }

      if ((cachedDevices?.length ?? 0) > 0 || (cachedReadings?.length ?? 0) > 0) {
        setDevices(cachedDevices ?? []);
        setLatestReadings(cachedReadings ?? []);
        setUsingCachedData(true);
        setLastSyncedAt(syncMeta?.lastSyncedAt ?? null);
        setError(
          navigator.onLine
            ? 'Network unstable. Showing cached dashboard data.'
            : 'Offline. Showing last cached dashboard data.',
        );
      } else {
        setError(reason instanceof Error ? reason.message : 'Failed to load dashboard data');
      }
    } finally {
      setLoading(false);
    }
  }, [persistCache]);

  useEffect(() => {
    void refreshSnapshot();

    const stop = createWebSocketClient({
      url: WS_URL,
      onConnectionChange: setWsConnected,
      onReconnectAttempt: () => {
        // No-op hook point for telemetry.
      },
      onMessage(event) {
        if (event.type === 'reading:new') {
          const reading = event.data as Reading;

          setLatestReadings((current) => {
            const next = [reading, ...current.filter((item) => item.id !== reading.id)].slice(0, 50);
            void cacheReadings(next).catch(() => undefined);
            return next;
          });
          return;
        }

        if (
          event.type.startsWith('device:') ||
          event.type.startsWith('rule:') ||
          event.type.startsWith('action:') ||
          event.type === 'rule:triggered'
        ) {
          void refreshSnapshot();
        }
      },
    });

    const interval = window.setInterval(() => {
      void refreshSnapshot();
    }, 20_000);

    const onOnline = (): void => {
      void refreshSnapshot();
    };

    const onOffline = (): void => {
      setUsingCachedData(true);
      setWsConnected(false);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      stop();
      window.clearInterval(interval);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, [refreshSnapshot]);

  const createDevice = useCallback(async (payload: z.input<typeof deviceCreateSchema>) => {
    const parsed = deviceCreateSchema.parse(payload);
    const timestamp = new Date().toISOString();
    const optimisticId = `temp-device-${crypto.randomUUID()}`;

    const optimisticDevice: Device = {
      id: optimisticId,
      name: parsed.name,
      type: parsed.type,
      location: parsed.location,
      status: parsed.status,
      metadata: parsed.metadata,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setDevices((current) => {
      const next = [optimisticDevice, ...current];
      void cacheDevices(next).catch(() => undefined);
      return next;
    });

    try {
      const created = await api.createDevice(parsed);
      setDevices((current) => {
        const next = current.map((device) => (device.id === optimisticId ? created : device));
        void cacheDevices(next).catch(() => undefined);
        return next;
      });
      return created;
    } catch (reason) {
      setDevices((current) => {
        const next = current.filter((device) => device.id !== optimisticId);
        void cacheDevices(next).catch(() => undefined);
        return next;
      });
      throw reason;
    }
  }, []);

  const createRule = useCallback(async (payload: z.input<typeof ruleCreateSchema>) => {
    const parsed = ruleCreateSchema.parse(payload);
    const timestamp = new Date().toISOString();
    const optimisticId = `temp-rule-${crypto.randomUUID()}`;

    const optimisticRule: Rule = {
      id: optimisticId,
      name: parsed.name,
      description: parsed.description,
      deviceId: parsed.deviceId,
      enabled: parsed.enabled,
      condition: parsed.condition,
      action: parsed.action,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    setRules((current) => [optimisticRule, ...current]);

    try {
      const created = await api.createRule(parsed);
      setRules((current) => current.map((rule) => (rule.id === optimisticId ? created : rule)));
      return created;
    } catch (reason) {
      setRules((current) => current.filter((rule) => rule.id !== optimisticId));
      throw reason;
    }
  }, []);

  const updateRule = useCallback(async (id: string, payload: z.input<typeof ruleUpdateSchema>) => {
    const parsed = ruleUpdateSchema.parse(payload);

    const previousRule = rules.find((rule) => rule.id === id);
    setRules((current) =>
      current.map((rule) =>
        rule.id === id
          ? {
              ...rule,
              ...parsed,
              updatedAt: new Date().toISOString(),
            }
          : rule,
      ),
    );

    try {
      const updated = await api.updateRule(id, parsed);
      setRules((current) => current.map((rule) => (rule.id === updated.id ? updated : rule)));
      return updated;
    } catch (reason) {
      if (previousRule) {
        setRules((current) => current.map((rule) => (rule.id === id ? previousRule : rule)));
      }
      throw reason;
    }
  }, [rules]);

  const fetchDevice = useCallback(
    async (id: string): Promise<Device> => {
      try {
        return await api.getDevice(id);
      } catch (reason) {
        const cachedDevice = devices.find((device) => device.id === id);
        if (cachedDevice) {
          return cachedDevice;
        }
        throw reason;
      }
    },
    [devices],
  );

  const fetchReadings = useCallback(async (query: ReadingQuery): Promise<Reading[]> => {
    try {
      return await api.getReadings(query);
    } catch (reason) {
      const cached = await readCachedReadings().catch(() => null);
      if (!cached) {
        throw reason;
      }

      return filterReadings(cached, query);
    }
  }, []);

  const fetchLogs = useCallback(
    async (limit?: number, level?: EventLog['level']) => api.getLogs({ limit, level }),
    [],
  );

  const sendAction = useCallback(async (payload: ActionRequest) => api.postAction(payload), []);

  const value = useMemo<DashboardContextValue>(
    () => ({
      devices,
      latestReadings,
      rules,
      recentLogs,
      loading,
      wsConnected,
      error,
      usingCachedData,
      lastSyncedAt,
      refreshSnapshot,
      createDevice,
      createRule,
      updateRule,
      fetchDevice,
      fetchReadings,
      fetchLogs,
      sendAction,
    }),
    [
      devices,
      latestReadings,
      rules,
      recentLogs,
      loading,
      wsConnected,
      error,
      usingCachedData,
      lastSyncedAt,
      refreshSnapshot,
      createDevice,
      createRule,
      updateRule,
      fetchDevice,
      fetchReadings,
      fetchLogs,
      sendAction,
    ],
  );

  return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
};

export const useDashboard = (): DashboardContextValue => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used inside DashboardProvider');
  }
  return context;
};
