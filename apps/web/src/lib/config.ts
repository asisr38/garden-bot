const stripTrailingSlash = (value: string): string => value.replace(/\/$/, '');

export const API_BASE_URL = stripTrailingSlash(
  import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000',
);

const defaultWsUrl = API_BASE_URL.replace(/^http/, 'ws');

export const WS_URL = import.meta.env.VITE_WS_URL ?? `${defaultWsUrl}/ws`;
