interface RealtimeEvent {
  type: string;
  data: unknown;
}

interface WebSocketClientOptions {
  url: string;
  onMessage: (event: RealtimeEvent) => void;
  onConnectionChange: (connected: boolean) => void;
  onReconnectAttempt?: (attempt: number) => void;
}

const INITIAL_RETRY_MS = 1000;
const MAX_RETRY_MS = 10000;

export const createWebSocketClient = (options: WebSocketClientOptions): (() => void) => {
  let socket: WebSocket | null = null;
  let reconnectTimer: number | undefined;
  let closedByUser = false;
  let retryDelay = INITIAL_RETRY_MS;
  let reconnectAttempts = 0;

  const clearReconnectTimer = (): void => {
    if (reconnectTimer !== undefined) {
      window.clearTimeout(reconnectTimer);
      reconnectTimer = undefined;
    }
  };

  const scheduleReconnect = (): void => {
    if (closedByUser || !navigator.onLine) {
      return;
    }

    reconnectAttempts += 1;
    options.onReconnectAttempt?.(reconnectAttempts);

    clearReconnectTimer();
    reconnectTimer = window.setTimeout(() => {
      void connect();
    }, retryDelay);

    retryDelay = Math.min(MAX_RETRY_MS, Math.round(retryDelay * 1.6));
  };

  const connect = async (): Promise<void> => {
    if (closedByUser || !navigator.onLine) {
      options.onConnectionChange(false);
      return;
    }

    clearReconnectTimer();

    socket = new WebSocket(options.url);

    socket.onopen = () => {
      retryDelay = INITIAL_RETRY_MS;
      reconnectAttempts = 0;
      options.onConnectionChange(true);
    };

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data as string) as RealtimeEvent;
        options.onMessage(payload);
      } catch {
        // Ignore malformed payloads
      }
    };

    socket.onerror = () => {
      options.onConnectionChange(false);
    };

    socket.onclose = () => {
      options.onConnectionChange(false);
      scheduleReconnect();
    };
  };

  const onOnline = (): void => {
    retryDelay = INITIAL_RETRY_MS;
    reconnectAttempts = 0;
    void connect();
  };

  const onOffline = (): void => {
    options.onConnectionChange(false);
    clearReconnectTimer();
    socket?.close();
  };

  window.addEventListener('online', onOnline);
  window.addEventListener('offline', onOffline);

  void connect();

  return () => {
    closedByUser = true;
    clearReconnectTimer();
    window.removeEventListener('online', onOnline);
    window.removeEventListener('offline', onOffline);
    socket?.close();
  };
};
