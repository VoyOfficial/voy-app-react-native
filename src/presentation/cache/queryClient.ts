import {
  QueryClient,
  notifyManager,
  onlineManager,
} from '@tanstack/react-query';
import { LIST_STALE_TIME_MS, QUERY_GC_TIME_MS } from './cachePolicy';

const scheduleOnMicrotask = (callback: () => void): void => {
  const queue = (globalThis as { queueMicrotask?: (cb: () => void) => void })
    .queueMicrotask;

  if (queue) {
    queue(callback);
    return;
  }

  setTimeout(callback, 0);
};

notifyManager.setScheduler(scheduleOnMicrotask);
onlineManager.setOnline(true);

export const scheduleQueryNotification = scheduleOnMicrotask;

export const createAppQueryClient = (
  gcTime: number = QUERY_GC_TIME_MS,
): QueryClient =>
  new QueryClient({
    defaultOptions: {
      queries: {
        gcTime,
        networkMode: 'always',
        refetchOnReconnect: false,
        refetchOnWindowFocus: false,
        retry: false,
        staleTime: LIST_STALE_TIME_MS,
      },
      mutations: {
        gcTime,
        networkMode: 'always',
        retry: false,
      },
    },
  });
