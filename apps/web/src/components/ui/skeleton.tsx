import { cn } from '../../lib/cn';

interface SkeletonProps {
  className?: string;
}

export const Skeleton = ({ className }: SkeletonProps): JSX.Element => {
  return <div className={cn('animate-pulseSoft rounded-xl bg-slate-200/70 dark:bg-slate-700/50', className)} />;
};
