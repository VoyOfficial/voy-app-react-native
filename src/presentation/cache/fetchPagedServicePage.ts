import { InfiniteData } from '@tanstack/react-query';
import { appendShortPageIfNeeded, nextTokenAfterPage } from '../helpers/paging';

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
    return {
      items: page.items,
      nextPageToken: nextTokenAfterPage(page.items, page.nextPageToken),
    };
  }

  const first = await fetchPage(undefined);
  return appendShortPageIfNeeded(first, fetchPage, isCancelled);
};
