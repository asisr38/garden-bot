import type { Device, Reading } from '@garden-bot/shared';

interface CacheRecord<T> {
  key: string;
  value: T;
}

interface SyncMetadata {
  lastSyncedAt: string;
}

const DB_NAME = 'garden-bot-cache';
const STORE_NAME = 'cache_entries';
const DB_VERSION = 1;

const DEVICES_KEY = 'devices';
const READINGS_KEY = 'readings';
const SYNC_META_KEY = 'sync_meta';

let dbPromise: Promise<IDBDatabase> | null = null;

const openDatabase = (): Promise<IDBDatabase> => {
  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      resolve(request.result);
    };

    request.onerror = () => {
      reject(request.error ?? new Error('Failed to open IndexedDB'));
    };
  });

  return dbPromise;
};

const withStore = async <T>(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => Promise<T>,
): Promise<T> => {
  const db = await openDatabase();
  const transaction = db.transaction(STORE_NAME, mode);
  const store = transaction.objectStore(STORE_NAME);

  const result = await operation(store);

  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error('IndexedDB transaction failed'));
    transaction.onabort = () => reject(transaction.error ?? new Error('IndexedDB transaction aborted'));
  });

  return result;
};

const setCache = async <T>(key: string, value: T): Promise<void> => {
  await withStore('readwrite', async (store) => {
    await new Promise<void>((resolve, reject) => {
      const request = store.put({ key, value } as CacheRecord<T>);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error ?? new Error(`Failed to cache ${key}`));
    });
  });
};

const getCache = async <T>(key: string): Promise<T | null> => {
  return withStore('readonly', async (store) => {
    const record = await new Promise<CacheRecord<T> | undefined>((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => resolve(request.result as CacheRecord<T> | undefined);
      request.onerror = () => reject(request.error ?? new Error(`Failed to read cache ${key}`));
    });

    return record?.value ?? null;
  });
};

export const cacheDevices = (devices: Device[]): Promise<void> => setCache(DEVICES_KEY, devices);

export const cacheReadings = (readings: Reading[]): Promise<void> => setCache(READINGS_KEY, readings);

export const cacheSyncMetadata = (metadata: SyncMetadata): Promise<void> => setCache(SYNC_META_KEY, metadata);

export const readCachedDevices = (): Promise<Device[] | null> => getCache<Device[]>(DEVICES_KEY);

export const readCachedReadings = (): Promise<Reading[] | null> => getCache<Reading[]>(READINGS_KEY);

export const readSyncMetadata = (): Promise<SyncMetadata | null> => getCache<SyncMetadata>(SYNC_META_KEY);
