import { InfiniteData } from '@tanstack/react-query';
import {
  PagingSupersededError,
  appendShortPageIfNeeded,
  nextTokenAfterPage,
} from '../helpers/paging';

export type ServicePage<T> = {
  items: T[];
  nextPageToken?: string;
};

export const flattenServicePages = <T>(
  data?: InfiniteData<ServicePage<T>>,
): T[] => data?.pages.flatMap((page) => page.items) ?? [];

export const fetchPagedServicePage = async <T>(
  pageParam: string | undefined,
  fetchPage: (token?: string) => Promise<ServicePage<T>>,
  isCancelled?: () => boolean,
): Promise<ServicePage<T>> => {
  if (pageParam) {
    const page = await fetchPage(pageParam);
    if (isCancelled?.()) {
      throw new PagingSupersededError();
    }
    return {
      items: page.items,
      nextPageToken: nextTokenAfterPage(page.items, page.nextPageToken),
    };
  }

  const first = await fetchPage(undefined);
  if (isCancelled?.()) {
    throw new PagingSupersededError();
  }
  try {
    return await appendShortPageIfNeeded(first, fetchPage, isCancelled);
  } catch (error) {
    if (!(error instanceof Error) || error.name !== 'SearchChangedError') {
      throw error;
    }
    const retry = await fetchPage(undefined);
    if (isCancelled?.()) {
      throw new PagingSupersededError();
    }
    try {
      return await appendShortPageIfNeeded(retry, fetchPage, isCancelled);
    } catch (retryError) {
      if (
        !(retryError instanceof Error) ||
        retryError.name !== 'SearchChangedError'
      ) {
        throw retryError;
      }
      return {
        items: retry.items,
        nextPageToken: nextTokenAfterPage(retry.items, retry.nextPageToken),
      };
    }
  }
};
