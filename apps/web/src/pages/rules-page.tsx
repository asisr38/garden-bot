import type { FormEvent } from 'react';
import { useState } from 'react';

import { Card } from '../components/ui/card';
import { MotionButton } from '../components/ui/motion-button';
import { ToggleSwitch } from '../components/ui/toggle-switch';
import { useDashboard } from '../context/dashboard-context';

export const RulesPage = (): JSX.Element => {
  const { rules, devices, createRule, updateRule } = useDashboard();

  const [name, setName] = useState('');
  const [metric, setMetric] = useState('temperature');
  const [operator, setOperator] = useState<'>' | '>=' | '<' | '<=' | '==' | '!='>('>');
  const [threshold, setThreshold] = useState('30');
  const [deviceId, setDeviceId] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onCreateRule = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setSubmitting(true);

    try {
      setError(null);
      await createRule({
        name,
        enabled: true,
        deviceId: deviceId || undefined,
        condition: {
          metric,
          operator,
          threshold: Number(threshold),
        },
        action: {
          type: 'notify',
          payload: {
            channel: 'dashboard',
          },
        },
      });

      setName('');
      setThreshold('30');
      setDeviceId('');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Failed to create rule');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleRule = async (id: string, enabled: boolean): Promise<void> => {
    await updateRule(id, { enabled: !enabled });
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[1.8fr_1fr]">
      <Card>
        <header className="mb-4">
          <h2 className="font-heading text-xl font-semibold text-ink">Automation Rules</h2>
          <p className="text-sm text-muted">Animated toggle controls with optimistic updates.</p>
        </header>

        <div className="space-y-3">
          {rules.length === 0 ? (
            <p className="text-sm text-muted">No rules created yet.</p>
          ) : (
            rules.map((rule) => (
              <article key={rule.id} className="rounded-xl border border-slate-200/70 bg-surfaceAlt/60 p-4 dark:border-slate-700/60">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-ink">{rule.name}</h3>
                    <p className="text-sm text-muted">
                      {rule.condition.metric} {rule.condition.operator} {rule.condition.threshold}
                    </p>
                    <p className="text-xs text-muted">
                      {rule.deviceId ? `Device-bound rule (${rule.deviceId.slice(0, 8)}...)` : 'Applies to all devices'}
                    </p>
                  </div>
                  <ToggleSwitch
                    enabled={rule.enabled}
                    onChange={() => void toggleRule(rule.id, rule.enabled)}
                    label={`Toggle ${rule.name}`}
                  />
                </div>
              </article>
            ))
          )}
        </div>
      </Card>

      <Card>
        <header className="mb-4">
          <h2 className="font-heading text-lg font-semibold text-ink">Create Rule</h2>
          <p className="text-sm text-muted">Fast threshold-based automation.</p>
        </header>

        {error ? <p className="mb-3 rounded-lg bg-danger/15 p-2 text-sm text-danger">{error}</p> : null}

        <form className="space-y-3" onSubmit={(event) => void onCreateRule(event)}>
          <label className="block text-sm">
            <span className="mb-1 block text-muted">Rule name</span>
            <input
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label className="block text-sm">
            <span className="mb-1 block text-muted">Metric</span>
            <input
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={metric}
              onChange={(event) => setMetric(event.target.value)}
              required
            />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <label className="block text-sm">
              <span className="mb-1 block text-muted">Operator</span>
              <select
                className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
                value={operator}
                onChange={(event) => setOperator(event.target.value as typeof operator)}
              >
                <option value=">">{'>'}</option>
                <option value=">=">{'>='}</option>
                <option value="<">{'<'}</option>
                <option value="<=">{'<='}</option>
                <option value="==">{'=='}</option>
                <option value="!=">{'!='}</option>
              </select>
            </label>

            <label className="block text-sm">
              <span className="mb-1 block text-muted">Threshold</span>
              <input
                className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
                type="number"
                value={threshold}
                onChange={(event) => setThreshold(event.target.value)}
                required
              />
            </label>
          </div>

          <label className="block text-sm">
            <span className="mb-1 block text-muted">Target device (optional)</span>
            <select
              className="w-full rounded-xl border border-slate-200/80 bg-surface px-3 py-2 dark:border-slate-700"
              value={deviceId}
              onChange={(event) => setDeviceId(event.target.value)}
            >
              <option value="">All devices</option>
              {devices.map((device) => (
                <option value={device.id} key={device.id}>
                  {device.name}
                </option>
              ))}
            </select>
          </label>

          <MotionButton type="submit" className="w-full" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Rule'}
          </MotionButton>
        </form>
      </Card>
    </div>
  );
};
