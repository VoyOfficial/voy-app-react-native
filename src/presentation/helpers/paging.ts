export const SHORT_PAGE_ITEM_THRESHOLD = 4;

export type PagedItems<T> = {
  items: T[];
  nextPageToken?: string;
};

export const nextTokenAfterPage = (
  items: unknown[],
  nextPageToken?: string,
): string | undefined => (items.length === 0 ? undefined : nextPageToken);

export const shouldPrefetchShortPage = (
  items: unknown[],
  nextPageToken?: string,
): boolean =>
  Boolean(
    nextPageToken &&
      items.length > 0 &&
      items.length <= SHORT_PAGE_ITEM_THRESHOLD,
  );

export const appendShortPageIfNeeded = async <T>(
  firstPage: PagedItems<T>,
  fetchNext: (token: string) => Promise<PagedItems<T>>,
  isStale?: () => boolean,
): Promise<PagedItems<T>> => {
  let items = firstPage.items;
  let nextPageToken = nextTokenAfterPage(
    firstPage.items,
    firstPage.nextPageToken,
  );

  if (!shouldPrefetchShortPage(items, nextPageToken) || !nextPageToken) {
    return { items, nextPageToken };
  }

  try {
    const more = await fetchNext(nextPageToken);
    if (isStale?.()) {
      return { items, nextPageToken };
    }
    if (more.items.length > 0) {
      items = [...items, ...more.items];
    }
    nextPageToken = nextTokenAfterPage(more.items, more.nextPageToken);
  } catch {
    return { items, nextPageToken };
  }

  return { items, nextPageToken };
};
