import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

import { Card } from '../components/ui/card';
import { MotionButton } from '../components/ui/motion-button';
import { Skeleton } from '../components/ui/skeleton';
import { StatCard } from '../components/ui/stat-card';
import { useDashboard } from '../context/dashboard-context';

const shortTime = (value: string): string => {
  const date = new Date(value);
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
};

export const OverviewPage = (): JSX.Element => {
  const { devices, latestReadings, recentLogs, rules, loading, error } = useDashboard();
  const [showTrendMobile, setShowTrendMobile] = useState(false);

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
  const hasTrendData = chartData.length > 0;

  return (
    <div className="space-y-4">
      {error ? <Card className="border-warning/40 bg-warning/10 p-3 text-sm text-warning">{error}</Card> : null}

      <section className="grid grid-cols-2 gap-3">
        <StatCard label="Devices" value={devices.length} note={`${onlineCount} online`} loading={loading} compact />
        <StatCard label="Rules" value={rules.length} note={`${activeRules} active`} loading={loading} compact />
        <StatCard label="Readings" value={latestReadings.length} note="latest 30" loading={loading} compact />
        <StatCard label="Events" value={recentLogs.length} note="latest 30" loading={loading} compact />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.45fr_1fr]">
        <Card className="p-4 sm:p-5">
          <header className="mb-3 flex items-start justify-between gap-3">
            <div>
              <h2 className="font-heading text-base font-semibold text-ink sm:text-lg">Sensor Trend</h2>
              <p className="text-xs text-muted sm:text-sm">Realtime and cached telemetry snapshot.</p>
            </div>
            {!loading && hasTrendData ? (
              <MotionButton
                variant="secondary"
                className="px-3 py-1.5 text-xs md:hidden"
                onClick={() => setShowTrendMobile((value) => !value)}
              >
                {showTrendMobile ? 'Hide Trend' : 'Show Trend'}
              </MotionButton>
            ) : null}
          </header>

          {loading ? (
            <Skeleton className="h-52 w-full sm:h-60" />
          ) : !hasTrendData ? (
            <p className="text-sm text-muted">No readings yet.</p>
          ) : (
            <>
              <div className="hidden h-52 w-full md:block md:h-60">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.35)" />
                    <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="rgba(100, 116, 139, 0.8)" />
                    <YAxis tick={{ fontSize: 11 }} stroke="rgba(100, 116, 139, 0.8)" />
                    <Tooltip />
                    <Line
                      type="monotone"
                      dataKey="value"
                      stroke="#14b8a6"
                      strokeWidth={2.25}
                      dot={false}
                      isAnimationActive
                      animationDuration={200}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {showTrendMobile ? (
                <div className="h-48 w-full md:hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.35)" />
                      <XAxis dataKey="time" tick={{ fontSize: 11 }} stroke="rgba(100, 116, 139, 0.8)" />
                      <YAxis tick={{ fontSize: 11 }} stroke="rgba(100, 116, 139, 0.8)" />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#14b8a6"
                        strokeWidth={2.25}
                        dot={false}
                        isAnimationActive
                        animationDuration={200}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <p className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 px-3 py-2 text-xs text-muted md:hidden dark:border-slate-700/60">
                  Trend hidden on mobile to keep this view compact.
                </p>
              )}
            </>
          )}
        </Card>

        <Card className="p-4 sm:p-5">
          <header className="mb-3">
            <h2 className="font-heading text-base font-semibold text-ink sm:text-lg">Recent Logs</h2>
            <p className="text-xs text-muted sm:text-sm">Latest operational events.</p>
          </header>

          <div className="space-y-2">
            {loading ? (
              <>
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </>
            ) : recentLogs.length === 0 ? (
              <p className="text-sm text-muted">No logs found.</p>
            ) : (
              recentLogs.slice(0, 6).map((log) => (
                <article
                  key={log.id}
                  className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-2.5 text-sm dark:border-slate-700/60"
                >
                  <p className="font-semibold leading-snug text-ink">{log.message}</p>
                  <p className="mt-1 text-[11px] text-muted">
                    {new Date(log.timestamp).toLocaleString()} | {log.source} | {log.level}
                  </p>
                </article>
              ))
            )}
          </div>
        </Card>
      </section>
    </div>
  );
};
