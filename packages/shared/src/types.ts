export type DeviceStatus = 'online' | 'offline' | 'maintenance';

export interface Device {
  id: string;
  name: string;
  type: string;
  location?: string;
  status: DeviceStatus;
  metadata?: Record<string, string>;
  createdAt: string;
  updatedAt: string;
}

export interface Reading {
  id: string;
  deviceId: string;
  metric: string;
  value: number;
  unit: string;
  timestamp: string;
}

export type RuleOperator = '>' | '>=' | '<' | '<=' | '==' | '!=';

export interface RuleCondition {
  metric: string;
  operator: RuleOperator;
  threshold: number;
}

export interface RuleAction {
  type: 'notify' | 'toggle_device' | 'custom';
  targetDeviceId?: string;
  payload?: Record<string, unknown>;
}

export interface Rule {
  id: string;
  name: string;
  description?: string;
  deviceId?: string;
  enabled: boolean;
  condition: RuleCondition;
  action: RuleAction;
  createdAt: string;
  updatedAt: string;
}

export type EventLogLevel = 'info' | 'warn' | 'error';

export interface EventLog {
  id: string;
  level: EventLogLevel;
  message: string;
  source: 'api' | 'rule_engine' | 'device' | 'action';
  entityType?: 'device' | 'reading' | 'rule' | 'action';
  entityId?: string;
  metadata?: Record<string, unknown>;
  timestamp: string;
}

export interface ActionRequest {
  deviceId: string;
  action: 'turn_on' | 'turn_off' | 'restart' | 'custom';
  payload?: Record<string, unknown>;
  requestedBy?: string;
}

export interface ActionResult {
  id: string;
  status: 'accepted' | 'rejected';
  requestedAt: string;
  request: ActionRequest;
}

export interface ReadingQuery {
  deviceId?: string;
  metric?: string;
  from?: string;
  to?: string;
  limit?: number;
}

export interface RuleQuery {
  enabled?: boolean;
  deviceId?: string;
}

export interface LogQuery {
  level?: EventLogLevel;
  source?: EventLog['source'];
  limit?: number;
}

export interface DashboardSnapshot {
  devices: Device[];
  latestReadings: Reading[];
  rules: Rule[];
  recentLogs: EventLog[];
}
