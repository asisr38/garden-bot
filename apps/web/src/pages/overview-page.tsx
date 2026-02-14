import { useMemo } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { Card } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { StatCard } from '../components/ui/stat-card';
import { useDashboard } from '../context/dashboard-context';

const shortTime = (value: string): string => {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export const OverviewPage = (): JSX.Element => {
  const { devices, latestReadings, recentLogs, rules, loading, error } = useDashboard();

  const chartData = useMemo(
    () =>
      latestReadings
        .slice(0, 24)
        .reverse()
        .map((reading) => ({
          time: shortTime(reading.timestamp),
          value: Number(reading.value.toFixed(2)),
        })),
    [latestReadings],
  );

  const onlineCount = devices.filter((device) => device.status === 'online').length;
  const activeRules = rules.filter((rule) => rule.enabled).length;

  return (
    <div className="space-y-5">
      {error ? <Card className="border-warning/40 bg-warning/10 text-warning">{error}</Card> : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Devices" value={devices.length} note={`${onlineCount} online`} loading={loading} />
        <StatCard label="Rules" value={rules.length} note={`${activeRules} active`} loading={loading} />
        <StatCard label="Readings" value={latestReadings.length} note="latest 30" loading={loading} />
        <StatCard label="Events" value={recentLogs.length} note="latest 30" loading={loading} />
      </section>

      <Card>
        <header className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-ink">Sensor Trend</h2>
          <p className="text-sm text-muted">Animated updates from realtime and cached state.</p>
        </header>

        {loading ? (
          <Skeleton className="h-72 w-full" />
        ) : chartData.length === 0 ? (
          <p className="text-sm text-muted">No readings yet.</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.35)" />
                <XAxis dataKey="time" tick={{ fontSize: 12 }} stroke="rgba(100, 116, 139, 0.8)" />
                <YAxis tick={{ fontSize: 12 }} stroke="rgba(100, 116, 139, 0.8)" />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#14b8a6"
                  strokeWidth={2.5}
                  dot={false}
                  isAnimationActive
                  animationDuration={220}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Card>

      <Card>
        <header className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-ink">Recent Logs</h2>
          <p className="text-sm text-muted">Operational and automation activity.</p>
        </header>

        <div className="space-y-2">
          {loading ? (
            <>
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
            </>
          ) : recentLogs.length === 0 ? (
            <p className="text-sm text-muted">No logs found.</p>
          ) : (
            recentLogs.slice(0, 8).map((log) => (
              <article key={log.id} className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-3 text-sm dark:border-slate-700/60">
                <p className="font-semibold text-ink">{log.message}</p>
                <p className="text-xs text-muted">
                  {new Date(log.timestamp).toLocaleString()} | {log.source} | {log.level}
                </p>
              </article>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
