import { useRef } from 'react';
import {
  QueryKey,
  useInfiniteQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { LIST_STALE_TIME_MS } from './cachePolicy';
import { ServicePage, fetchPagedServicePage } from './fetchPagedServicePage';
import { isSearchChangedError } from './isSearchChangedError';

type Props<T> = {
  queryKey: QueryKey;
  enabled: boolean;
  fetchPage: (token?: string) => Promise<ServicePage<T>>;
  isCancelled?: () => boolean;
  staleTime?: number;
};

const usePagedServiceQuery = <T>({
  queryKey,
  enabled,
  fetchPage,
  isCancelled,
  staleTime = LIST_STALE_TIME_MS,
}: Props<T>) => {
  const queryClient = useQueryClient();
  const fetchPageRef = useRef(fetchPage);
  const cancelledRef = useRef(isCancelled);
  const loadingMoreRef = useRef(false);
  fetchPageRef.current = fetchPage;
  cancelledRef.current = isCancelled;

  const query = useInfiniteQuery({
    queryKey,
    enabled,
    initialPageParam: undefined as string | undefined,
    staleTime,
    retry: false,
    queryFn: ({ pageParam }) =>
      fetchPagedServicePage(
        pageParam,
        (token) => fetchPageRef.current(token),
        () => cancelledRef.current?.() ?? false,
      ),
    getNextPageParam: (lastPage) => lastPage.nextPageToken,
  });

  const items = query.data?.pages.flatMap((page) => page.items) ?? [];

  const restartFromFirstPage = async () => {
    await queryClient.resetQueries({ queryKey });
  };

  const loadMore = async () => {
    if (!enabled || !query.hasNextPage || loadingMoreRef.current) {
      return;
    }

    loadingMoreRef.current = true;
    try {
      const result = await query.fetchNextPage();
      if (isSearchChangedError(result.error)) {
        await restartFromFirstPage();
      }
    } finally {
      loadingMoreRef.current = false;
    }
  };

  return {
    items,
    hasNextPage: Boolean(query.hasNextPage),
    loadingMore: query.isFetchingNextPage,
    isInitialError: Boolean(query.isError && !query.data),
    isFetched: query.isFetched,
    loadMore,
  };
};

export default usePagedServiceQuery;
