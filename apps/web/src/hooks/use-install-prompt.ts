import { useCallback, useEffect, useMemo, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

interface UseInstallPrompt {
  isInstallable: boolean;
  isInstalled: boolean;
  dismissInstall: () => void;
  promptInstall: () => Promise<boolean>;
}

const DISMISS_KEY = 'garden-bot-install-dismissed';

const readDismissed = (): boolean => {
  try {
    return localStorage.getItem(DISMISS_KEY) === 'true';
  } catch {
    return false;
  }
};

const writeDismissed = (): void => {
  try {
    localStorage.setItem(DISMISS_KEY, 'true');
  } catch {
    // Ignore storage write failures.
  }
};

export const useInstallPrompt = (): UseInstallPrompt => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(readDismissed);

  useEffect(() => {
    const onBeforeInstallPrompt = (event: Event): void => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onAppInstalled = (): void => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setDismissed(true);
      writeDismissed();
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstallPrompt);
    window.addEventListener('appinstalled', onAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstallPrompt);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const dismissInstall = useCallback(() => {
    setDismissed(true);
    writeDismissed();
  }, []);

  const promptInstall = useCallback(async (): Promise<boolean> => {
    if (!deferredPrompt) {
      return false;
    }

    await deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    const accepted = result.outcome === 'accepted';

    if (accepted) {
      setIsInstalled(true);
    }

    setDeferredPrompt(null);
    setDismissed(true);
    writeDismissed();

    return accepted;
  }, [deferredPrompt]);

  const isInstallable = useMemo(
    () => Boolean(deferredPrompt) && !dismissed && !isInstalled,
    [deferredPrompt, dismissed, isInstalled],
  );

  return {
    isInstallable,
    isInstalled,
    dismissInstall,
    promptInstall,
  };
};
