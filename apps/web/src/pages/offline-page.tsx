import { Card } from '../components/ui/card';

export const OfflinePage = (): JSX.Element => {
  return (
    <Card className="mx-auto max-w-xl text-center">
      <h2 className="font-heading text-2xl font-semibold text-ink">Offline mode</h2>
      <p className="mt-2 text-sm text-muted">
        The dashboard cannot reach the server right now. Cached readings and devices remain available.
      </p>
      <p className="mt-3 text-xs text-muted">
        Reconnect to refresh live values and rule status updates.
      </p>
    </Card>
  );
};
