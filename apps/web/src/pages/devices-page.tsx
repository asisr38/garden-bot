import type { FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Link } from 'react-router-dom';

import { Card } from '../components/ui/card';
import { Modal } from '../components/ui/modal';
import { MotionButton } from '../components/ui/motion-button';
import { Skeleton } from '../components/ui/skeleton';
import { useDashboard } from '../context/dashboard-context';
import { cn } from '../lib/cn';

export const DevicesPage = (): JSX.Element => {
  const { devices, createDevice, loading } = useDashboard();
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState('temperature_sensor');
  const [location, setLocation] = useState('');
  const [status, setStatus] = useState<'online' | 'offline' | 'maintenance'>('offline');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitting(true);

    try {
      setError(null);
      await createDevice({
        name,
        type,
        location: location || undefined,
        status,
      });

      setName('');
      setLocation('');
      setStatus('offline');
      setModalOpen(false);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Failed to create device');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="flex items-center justify-between">
        <div>
          <h2 className="font-heading text-xl font-semibold text-ink">Devices</h2>
          <p className="text-sm text-muted">Manage sensors and edge controllers.</p>
        </div>
        <MotionButton onClick={() => setModalOpen(true)}>Add Device</MotionButton>
      </Card>

      <Card>
        <div className="space-y-3">
          {loading ? (
            <>
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-24 w-full" />
            </>
          ) : devices.length === 0 ? (
            <p className="text-sm text-muted">No devices registered.</p>
          ) : (
            devices.map((device) => (
              <motion.div
                whileHover={{ y: -2 }}
                transition={{ duration: 0.18 }}
                key={device.id}
                className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-4 dark:border-slate-700/60"
              >
                <Link to={`/devices/${device.id}`} className="block">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-heading text-base font-semibold text-ink">{device.name}</h3>
                      <p className="text-sm text-muted">{device.type}</p>
                      <p className="text-sm text-muted">{device.location ?? 'No location set'}</p>
                    </div>
                    <span
                      className={cn(
                        'rounded-full px-2.5 py-1 text-xs font-semibold',
                        device.status === 'online' && 'bg-success/15 text-success',
                        device.status === 'offline' && 'bg-slate-300/40 text-slate-700 dark:text-slate-300',
                        device.status === 'maintenance' && 'bg-warning/15 text-warning',
                      )}
                    >
                      {device.status}
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </div>
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Device"
        subtitle="Optimistic create is enabled. Device appears instantly while request completes."
      >
        {error ? <p className="mb-3 rounded-lg bg-danger/15 p-2 text-sm text-danger">{error}</p> : null}
        <form className="space-y-3" onSubmit={(event) => void onSubmit(event)}>
          <label className="block text-sm">
            <span className="mb-1 block text-muted">Name</span>
            <input
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted">Type</span>
            <input
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={type}
              onChange={(event) => setType(event.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted">Location</span>
            <input
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted">Status</span>
            <select
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={status}
              onChange={(event) => setStatus(event.target.value as typeof status)}
            >
              <option value="offline">Offline</option>
              <option value="online">Online</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </label>

          <div className="flex justify-end gap-2 pt-1">
            <MotionButton variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </MotionButton>
            <MotionButton type="submit" disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Device'}
            </MotionButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
