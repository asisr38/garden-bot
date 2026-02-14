import type { Device, Reading } from '@garden-bot/shared';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { Card } from '../components/ui/card';
import { MotionButton } from '../components/ui/motion-button';
import { Skeleton } from '../components/ui/skeleton';
import { useDashboard } from '../context/dashboard-context';

export const DeviceDetailPage = (): JSX.Element => {
  const { id } = useParams();
  const { fetchDevice, fetchReadings, sendAction } = useDashboard();
  const [device, setDevice] = useState<Device | null>(null);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) {
      return;
    }

    const load = async (): Promise<void> => {
      setLoading(true);
      try {
        const [deviceData, readingsData] = await Promise.all([
          fetchDevice(id),
          fetchReadings({ deviceId: id, limit: 50 }),
        ]);
        setDevice(deviceData);
        setReadings(readingsData);
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [fetchDevice, fetchReadings, id]);

  const triggerAction = async (action: 'turn_on' | 'turn_off'): Promise<void> => {
    if (!id) {
      return;
    }

    const result = await sendAction({
      deviceId: id,
      action,
      requestedBy: 'dashboard',
    });
    setMessage(`Action ${result.request.action} accepted at ${new Date(result.requestedAt).toLocaleTimeString()}`);
  };

  if (!id) {
    return <Card className="text-sm text-muted">Invalid device id.</Card>;
  }

  return (
    <div className="space-y-5">
      <Card>
        <header className="mb-4">
          <h2 className="font-heading text-xl font-semibold text-ink">Device Detail</h2>
          <p className="text-sm text-muted">Inspect telemetry and trigger manual actions.</p>
        </header>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Skeleton className="h-36 w-full" />
            <Skeleton className="h-36 w-full" />
          </div>
        ) : device ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-4 dark:border-slate-700/60">
              <h3 className="font-heading text-lg font-semibold text-ink">{device.name}</h3>
              <p className="text-sm text-muted">Type: {device.type}</p>
              <p className="text-sm text-muted">Location: {device.location ?? 'N/A'}</p>
              <p className="text-sm text-muted">Status: {device.status}</p>
            </div>
            <div className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-4 dark:border-slate-700/60">
              <p className="mb-2 text-sm text-muted">Manual actions</p>
              <div className="flex flex-wrap gap-2">
                <MotionButton onClick={() => void triggerAction('turn_on')}>Turn On</MotionButton>
                <MotionButton variant="danger" onClick={() => void triggerAction('turn_off')}>
                  Turn Off
                </MotionButton>
              </div>
              {message ? <p className="mt-2 text-xs text-muted">{message}</p> : null}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted">Device not found.</p>
        )}
      </Card>

      <Card>
        <header className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-ink">Recent Readings</h2>
          <p className="text-sm text-muted">Latest 50 readings for this device.</p>
        </header>

        <div className="space-y-2">
          {loading ? (
            <>
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
              <Skeleton className="h-14 w-full" />
            </>
          ) : readings.length === 0 ? (
            <p className="text-sm text-muted">No readings for this device.</p>
          ) : (
            readings.map((reading) => (
              <article key={reading.id} className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-3 text-sm dark:border-slate-700/60">
                <p className="font-semibold text-ink">
                  {reading.metric}: {reading.value}
                  {reading.unit}
                </p>
                <p className="text-xs text-muted">{new Date(reading.timestamp).toLocaleString()}</p>
              </article>
            ))
          )}
        </div>
      </Card>
    </div>
  );
};
