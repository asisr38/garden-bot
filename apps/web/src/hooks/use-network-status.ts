import { useEffect, useState } from 'react';

interface NetworkStatus {
  isOnline: boolean;
  changedAt: number;
}

export const useNetworkStatus = (): NetworkStatus => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [changedAt, setChangedAt] = useState<number>(Date.now());

  useEffect(() => {
    const onOnline = (): void => {
      setIsOnline(true);
      setChangedAt(Date.now());
    };

    const onOffline = (): void => {
      setIsOnline(false);
      setChangedAt(Date.now());
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return { isOnline, changedAt };
};
