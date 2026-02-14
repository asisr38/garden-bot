import type { EventLog } from '@garden-bot/shared';
import { useEffect, useState } from 'react';

import { Card } from '../components/ui/card';
import { Skeleton } from '../components/ui/skeleton';
import { useDashboard } from '../context/dashboard-context';

export const LogsPage = (): JSX.Element => {
  const { fetchLogs } = useDashboard();
  const [logs, setLogs] = useState<EventLog[]>([]);
  const [level, setLevel] = useState<EventLog['level'] | ''>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async (): Promise<void> => {
      try {
        setLoading(true);
        const data = await fetchLogs(100, level || undefined);
        setLogs(data);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [fetchLogs, level]);

  return (
    <Card>
      <header className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-heading text-xl font-semibold text-ink">Event Logs</h2>
          <p className="text-sm text-muted">Filter operational events and incidents.</p>
        </div>

        <label className="text-sm text-muted" htmlFor="level-filter">
          Level
          <select
            id="level-filter"
            className="ml-2 rounded-xl border border-slate-200/80 bg-surface px-3 py-2 text-sm dark:border-slate-700"
            value={level}
            onChange={(event) => setLevel(event.target.value as typeof level)}
          >
            <option value="">All</option>
            <option value="info">Info</option>
            <option value="warn">Warn</option>
            <option value="error">Error</option>
          </select>
        </label>
      </header>

      <div className="space-y-2">
        {loading ? (
          <>
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </>
        ) : logs.length === 0 ? (
          <p className="text-sm text-muted">No logs for this filter.</p>
        ) : (
          logs.map((log) => (
            <article key={log.id} className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-3 text-sm dark:border-slate-700/60">
              <p className="font-semibold text-ink">{log.message}</p>
              <p className="text-xs text-muted">
                {new Date(log.timestamp).toLocaleString()} | {log.level} | {log.source}
              </p>
            </article>
          ))
        )}
      </div>
    </Card>
  );
};
