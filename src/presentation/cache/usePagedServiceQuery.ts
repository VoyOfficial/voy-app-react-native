import { MutableRefObject, useRef } from 'react';
import {
  QueryKey,
  keepPreviousData,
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
  generationRef?: MutableRefObject<number>;
  keepPrevious?: boolean;
  staleTime?: number;
};

const usePagedServiceQuery = <T>({
  queryKey,
  enabled,
  fetchPage,
  isCancelled,
  generationRef,
  keepPrevious = false,
  staleTime = LIST_STALE_TIME_MS,
}: Props<T>) => {
  const queryClient = useQueryClient();
  const loadingMoreRef = useRef(false);

  const query = useInfiniteQuery({
    queryKey,
    enabled,
    initialPageParam: undefined as string | undefined,
    staleTime,
    retry: false,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
    queryFn: ({ pageParam }) => {
      const startedAt = generationRef?.current;
      return fetchPagedServicePage(
        pageParam,
        (token) => fetchPage(token),
        () => {
          if (generationRef) {
            return generationRef.current !== startedAt;
          }
          return Boolean(isCancelled?.());
        },
      );
    },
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
    isPending: query.isPending,
    isInitialError: Boolean(query.isError && !query.data),
    isFetched: query.isFetched,
    refetch: () => query.refetch(),
    loadMore,
  };
};

export default usePagedServiceQuery;
