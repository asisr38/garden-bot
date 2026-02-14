import { Card } from './card';
import { Skeleton } from './skeleton';
import { cn } from '../../lib/cn';

interface StatCardProps {
  label: string;
  value: string | number;
  note?: string;
  loading?: boolean;
  compact?: boolean;
}

export const StatCard = ({
  label,
  value,
  note,
  loading = false,
  compact = false,
}: StatCardProps): JSX.Element => {
  return (
    <Card interactive className={cn(compact ? 'p-4' : '')}>
      <p className={cn('font-semibold uppercase text-muted', compact ? 'text-[11px] tracking-[0.13em]' : 'text-xs tracking-[0.16em]')}>
        {label}
      </p>
      {loading ? (
        <Skeleton className={cn('mt-3', compact ? 'h-7 w-16' : 'h-8 w-20')} />
      ) : (
        <p className={cn('mt-2 font-heading font-bold text-ink', compact ? 'text-2xl sm:text-[1.65rem]' : 'text-3xl')}>
          {value}
        </p>
      )}
      {loading ? (
        <Skeleton className={cn(compact ? 'mt-1.5 h-3.5 w-24' : 'mt-2 h-4 w-28')} />
      ) : note ? (
        <p className={cn('text-muted', compact ? 'mt-1 text-xs' : 'mt-1 text-sm')}>{note}</p>
      ) : null}
    </Card>
  );
};
