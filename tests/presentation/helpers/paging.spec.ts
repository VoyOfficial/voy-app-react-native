import {
  SHORT_PAGE_ITEM_THRESHOLD,
  appendShortPageIfNeeded,
  nextTokenAfterPage,
  shouldPrefetchShortPage,
} from '../../../src/presentation/helpers/paging';

describe('presentation helpers: paging', () => {
  test('nextTokenAfterPage clears token on empty page', () => {
    expect(nextTokenAfterPage([], 'page-2')).toBeUndefined();
    expect(nextTokenAfterPage([{ id: '1' }], 'page-2')).toEqual('page-2');
  });

  test('shouldPrefetchShortPage respects threshold', () => {
    expect(shouldPrefetchShortPage([1, 2], 't')).toBe(true);
    expect(
      shouldPrefetchShortPage(
        Array.from({ length: SHORT_PAGE_ITEM_THRESHOLD + 1 }),
        't',
      ),
    ).toBe(false);
    expect(shouldPrefetchShortPage([1, 2], undefined)).toBe(false);
  });

  test('appendShortPageIfNeeded merges a short first page', async () => {
    const fetchNext = jest.fn(async () => ({
      items: [{ id: '3' }, { id: '4' }],
    }));

    const result = await appendShortPageIfNeeded(
      {
        items: [{ id: '1' }, { id: '2' }],
        nextPageToken: 'page-2',
      },
      fetchNext,
    );

    expect(fetchNext).toHaveBeenCalledWith('page-2');
    expect(result.items.map((item) => item.id)).toEqual(['1', '2', '3', '4']);
    expect(result.nextPageToken).toBeUndefined();
  });

  test('appendShortPageIfNeeded skips when first page is full', async () => {
    const fetchNext = jest.fn();
    const items = Array.from(
      { length: SHORT_PAGE_ITEM_THRESHOLD + 1 },
      (_, i) => ({
        id: String(i),
      }),
    );

    const result = await appendShortPageIfNeeded(
      { items, nextPageToken: 'page-2' },
      fetchNext,
    );

    expect(fetchNext).not.toHaveBeenCalled();
    expect(result.items).toHaveLength(items.length);
    expect(result.nextPageToken).toEqual('page-2');
  });

  test('appendShortPageIfNeeded keeps page 1 when prefetch fails', async () => {
    const fetchNext = jest.fn(async () => {
      throw new Error('network');
    });

    const result = await appendShortPageIfNeeded(
      {
        items: [{ id: '1' }, { id: '2' }],
        nextPageToken: 'page-2',
      },
      fetchNext,
    );

    expect(result.items).toEqual([{ id: '1' }, { id: '2' }]);
    expect(result.nextPageToken).toEqual('page-2');
  });

  test('appendShortPageIfNeeded rejects when the request is superseded', async () => {
    const fetchNext = jest.fn(async () => ({
      items: [{ id: '3' }],
    }));

    await expect(
      appendShortPageIfNeeded(
        {
          items: [{ id: '1' }, { id: '2' }],
          nextPageToken: 'page-2',
        },
        fetchNext,
        () => true,
      ),
    ).rejects.toThrow('Paging request was superseded');
  });

  test('appendShortPageIfNeeded rethrows search changed', async () => {
    const searchChanged = new Error('search changed');
    searchChanged.name = 'SearchChangedError';
    const fetchNext = jest.fn(async () => {
      throw searchChanged;
    });

    await expect(
      appendShortPageIfNeeded(
        {
          items: [{ id: '1' }, { id: '2' }],
          nextPageToken: 'page-2',
        },
        fetchNext,
      ),
    ).rejects.toBe(searchChanged);
  });
});
