import { Card } from './card';
import { Skeleton } from './skeleton';

interface StatCardProps {
  label: string;
  value: string | number;
  note?: string;
  loading?: boolean;
}

export const StatCard = ({ label, value, note, loading = false }: StatCardProps): JSX.Element => {
  return (
    <Card interactive>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{label}</p>
      {loading ? <Skeleton className="mt-3 h-8 w-20" /> : <p className="mt-3 font-heading text-3xl font-bold text-ink">{value}</p>}
      {loading ? <Skeleton className="mt-2 h-4 w-28" /> : note ? <p className="mt-1 text-sm text-muted">{note}</p> : null}
    </Card>
  );
};
