-- Core schema for Raspberry Pi IoT dashboard platform (Supabase/Postgres)

CREATE TABLE IF NOT EXISTS devices (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  location TEXT,
  status TEXT NOT NULL CHECK (status IN ('online', 'offline', 'maintenance')),
  metadata JSONB,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS readings (
  id UUID PRIMARY KEY,
  "deviceId" UUID NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  metric TEXT NOT NULL,
  value DOUBLE PRECISION NOT NULL,
  unit TEXT NOT NULL,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS rules (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  "deviceId" UUID REFERENCES devices(id) ON DELETE SET NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  condition JSONB NOT NULL,
  action JSONB NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  "updatedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_logs (
  id UUID PRIMARY KEY,
  level TEXT NOT NULL CHECK (level IN ('info', 'warn', 'error')),
  message TEXT NOT NULL,
  source TEXT NOT NULL CHECK (source IN ('api', 'rule_engine', 'device', 'action')),
  "entityType" TEXT,
  "entityId" UUID,
  metadata JSONB,
  timestamp TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS action_requests (
  id UUID PRIMARY KEY,
  status TEXT NOT NULL CHECK (status IN ('accepted', 'rejected')),
  "requestedAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  request JSONB NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_readings_timestamp ON readings(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_readings_device_timestamp ON readings("deviceId", timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_rules_device ON rules("deviceId");
CREATE INDEX IF NOT EXISTS idx_event_logs_timestamp ON event_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_event_logs_source_level ON event_logs(source, level);
