import { useEffect, useMemo, useState } from 'react';

const formatRelativeTime = (isoTimestamp: string): string => {
  const target = new Date(isoTimestamp).getTime();
  const seconds = Math.max(0, Math.floor((Date.now() - target) / 1000));

  if (seconds < 45) {
    return 'just now';
  }

  if (seconds < 3600) {
    const mins = Math.floor(seconds / 60);
    return `${mins}m ago`;
  }

  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return `${hours}h ago`;
  }

  const days = Math.floor(seconds / 86400);
  return `${days}d ago`;
};

export const useRelativeTime = (isoTimestamp: string | null): string => {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!isoTimestamp) {
      return;
    }

    const timer = window.setInterval(() => setTick((value) => value + 1), 60_000);
    return () => {
      window.clearInterval(timer);
    };
  }, [isoTimestamp]);

  return useMemo(() => {
    if (!isoTimestamp) {
      return 'never';
    }

    return formatRelativeTime(isoTimestamp);
  }, [isoTimestamp, tick]);
};
