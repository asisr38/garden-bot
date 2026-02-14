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

export interface Repository {
  listDevices(): Promise<Device[]>;
  getDeviceById(id: string): Promise<Device | null>;
  createDevice(input: Omit<Device, 'id' | 'createdAt' | 'updatedAt'>): Promise<Device>;
  updateDevice(
    id: string,
    input: Partial<Omit<Device, 'id' | 'createdAt' | 'updatedAt'>>,
  ): Promise<Device | null>;
  deleteDevice(id: string): Promise<boolean>;

  listRules(query?: RuleQuery): Promise<Rule[]>;
  getRuleById(id: string): Promise<Rule | null>;
  createRule(input: Omit<Rule, 'id' | 'createdAt' | 'updatedAt'>): Promise<Rule>;
  updateRule(id: string, input: Partial<Omit<Rule, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Rule | null>;
  deleteRule(id: string): Promise<boolean>;

  createReading(input: Omit<Reading, 'id' | 'timestamp'> & { timestamp?: string }): Promise<Reading>;
  listReadings(query?: ReadingQuery): Promise<Reading[]>;
  listLatestReadings(limit: number): Promise<Reading[]>;

  createEventLog(input: Omit<EventLog, 'id' | 'timestamp'> & { timestamp?: string }): Promise<EventLog>;
  listEventLogs(query?: LogQuery): Promise<EventLog[]>;

  createActionResult(request: ActionRequest): Promise<ActionResult>;

  getDashboardSnapshot(): Promise<DashboardSnapshot>;
}
