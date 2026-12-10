import { waitFor } from '@testing-library/react-native';
import { SearchChangedError } from '~/data/errors';
import { GetPlaceDetails } from '~/domain/useCases';
import { PlaceDetailsModel } from '~/domain/models';
import {
  DETAILS_STALE_TIME_MS,
  LIST_STALE_TIME_MS,
  QUERY_GC_TIME_MS,
  createAppQueryClient,
  flattenServicePages,
  invalidateAfterSavedPlaceChange,
  scheduleQueryNotification,
  useSavedPlaceMutation,
} from '../../../src/presentation/cache';
import usePlaceList, {
  Origin,
} from '../../../src/presentation/placeList/usePlaceList';
import { usePlaceDetails } from '../../../src/presentation/placeDetails';
import { useSearch } from '../../../src/presentation/search';
import useHome from '../../../src/presentation/home/useHome';
import usePagedServiceQuery from '../../../src/presentation/cache/usePagedServiceQuery';
import { recommendationModelFactory } from '../helpers/recommendationModelFactory';
import placeListFactory from '../helpers/placeListFactory';
import { ListPlacesSpy } from '../helpers/listPlacesSpy';
import { ListRecommendationsSpy } from '../helpers/listRecommendationsSpy';
import { LocationServiceSpy } from '../helpers/locationServiceSpy';
import {
  createTestQueryClient,
  renderHookWithClient,
  renderHookWithQueryClient,
} from '../helpers/queryClientWrapper';

class DetailsSpy implements GetPlaceDetails {
  getCalled = 0;
  readonly placeDetails: PlaceDetailsModel = {
    title: 'Cafe',
    amountOfReviews: '4',
    businessHoursSummary: {
      sunday: { start: '08:00', end: '12:00' },
      monday: { start: '08:00', end: '12:00' },
      tuesday: { start: '08:00', end: '12:00' },
      wednesday: { start: '08:00', end: '12:00' },
      thursday: { start: '08:00', end: '12:00' },
      friday: { start: '08:00', end: '12:00' },
      saturday: { start: '08:00', end: '12:00' },
    },
    contact: '1',
    description: 'A cafe',
    distance: '10',
    fullLocation: 'Rua 1',
    location: 'Centro',
    photoOfReviewProfiles: [],
    gallerySummaryImages: ['https://example.com/a.jpg'],
    rating: '5',
  };

  get = async (): Promise<PlaceDetailsModel> => {
    this.getCalled += 1;
    return this.placeDetails;
  };
}

describe('Presentation: service cache', () => {
  test('should keep list results fresh for 5 minutes and details for 10, then collect them after 30', () => {
    expect(LIST_STALE_TIME_MS).toBe(5 * 60 * 1000);
    expect(DETAILS_STALE_TIME_MS).toBe(10 * 60 * 1000);
    expect(QUERY_GC_TIME_MS).toBe(30 * 60 * 1000);

    const queryClient = createAppQueryClient();
    expect(queryClient.getDefaultOptions().queries?.staleTime).toBe(
      LIST_STALE_TIME_MS,
    );
    expect(queryClient.getDefaultOptions().queries?.gcTime).toBe(
      QUERY_GC_TIME_MS,
    );
  });

  test('should not call ListPlaces again when the same list is opened within staleTime', async () => {
    const queryClient = createTestQueryClient();
    const listPlaces = new ListPlacesSpy(placeListFactory(5));
    const props = {
      navigate: jest.fn(),
      origin: Origin.Places,
      listPlaces,
      listRecommendations: new ListRecommendationsSpy(),
      locationService: new LocationServiceSpy(),
    };

    const first = renderHookWithClient(() => usePlaceList(props), queryClient);
    await waitFor(() => {
      expect(first.result.current.list).toHaveLength(5);
    });
    expect(listPlaces.listCalled).toBe(1);
    first.unmount();

    const second = renderHookWithClient(() => usePlaceList(props), queryClient);
    await waitFor(() => {
      expect(second.result.current.list).toHaveLength(5);
    });

    expect(listPlaces.listCalled).toBe(1);
  });

  test('should refetch the list after a place is saved', async () => {
    const listPlaces = new ListPlacesSpy(placeListFactory(5));
    const save = jest.fn().mockResolvedValue(undefined);
    const { result } = renderHookWithQueryClient(() => {
      const list = usePlaceList({
        navigate: jest.fn(),
        origin: Origin.Places,
        listPlaces,
        listRecommendations: new ListRecommendationsSpy(),
        locationService: new LocationServiceSpy(),
      });
      const mutation = useSavedPlaceMutation(save);
      return { list, mutation };
    });

    await waitFor(() => {
      expect(result.current.list.list).toHaveLength(5);
    });

    await result.current.mutation.mutateAsync({ placeId: 'place-1' });

    expect(save).toHaveBeenCalledWith({ placeId: 'place-1' });
    await waitFor(() => {
      expect(listPlaces.listCalled).toBe(2);
    });
  });

  test('should refetch place details after a place is removed from saved', async () => {
    const getPlaceDetails = new DetailsSpy();
    const remove = jest.fn().mockResolvedValue(undefined);
    const { result } = renderHookWithQueryClient(() => {
      const details = usePlaceDetails({
        id: 'place-9',
        getPlaceDetails,
      });
      const mutation = useSavedPlaceMutation(remove);
      return { details, mutation };
    });

    await waitFor(() => {
      expect(result.current.details.title).toBe(
        getPlaceDetails.placeDetails.title,
      );
    });
    expect(getPlaceDetails.getCalled).toBe(1);

    await result.current.mutation.mutateAsync({ placeId: 'place-9' });

    await waitFor(() => {
      expect(getPlaceDetails.getCalled).toBe(2);
    });
    expect(remove).toHaveBeenCalledWith({ placeId: 'place-9' });
  });

  test('should request the next page with nextPageToken and keep that page cached', async () => {
    const queryClient = createTestQueryClient();
    const firstPage = placeListFactory(5);
    const secondPage = placeListFactory(2);
    const listPlaces = new ListPlacesSpy(firstPage);
    const tokens: Array<string | undefined> = [];
    listPlaces.list = jest.fn(async (_location, nextPageToken?: string) => {
      tokens.push(nextPageToken);
      listPlaces.listCalled += 1;
      if (nextPageToken) {
        return { items: secondPage };
      }
      return { items: firstPage, nextPageToken: 'places-2' };
    });
    const props = {
      navigate: jest.fn(),
      origin: Origin.Places,
      listPlaces,
      listRecommendations: new ListRecommendationsSpy(),
      locationService: new LocationServiceSpy(),
    };

    const first = renderHookWithClient(() => usePlaceList(props), queryClient);
    await waitFor(() => {
      expect(first.result.current.list).toHaveLength(5);
    });

    await first.result.current.loadMore();

    await waitFor(() => {
      expect(first.result.current.list).toHaveLength(7);
    });
    expect(tokens).toEqual([undefined, 'places-2']);
    first.unmount();

    const second = renderHookWithClient(() => usePlaceList(props), queryClient);
    await waitFor(() => {
      expect(second.result.current.list).toHaveLength(7);
    });

    expect(tokens).toEqual([undefined, 'places-2']);
  });

  test('should restart from page 1 when the next page reports that the search changed', async () => {
    const firstPage = placeListFactory(5);
    const refreshed = placeListFactory(5).map((place, index) => ({
      ...place,
      id: `fresh-${index}`,
    }));
    const listPlaces = new ListPlacesSpy(firstPage);
    const tokens: Array<string | undefined> = [];
    listPlaces.list = jest.fn(async (_location, nextPageToken?: string) => {
      tokens.push(nextPageToken);
      listPlaces.listCalled += 1;
      if (nextPageToken) {
        throw new SearchChangedError();
      }
      if (listPlaces.listCalled > 1) {
        return { items: refreshed };
      }
      return { items: firstPage, nextPageToken: 'stale-token' };
    });

    const { result } = renderHookWithQueryClient(() =>
      usePlaceList({
        navigate: jest.fn(),
        origin: Origin.Places,
        listPlaces,
        listRecommendations: new ListRecommendationsSpy(),
        locationService: new LocationServiceSpy(),
      }),
    );

    await waitFor(() => {
      expect(result.current.list).toHaveLength(5);
    });

    await result.current.loadMore();

    await waitFor(() => {
      expect(result.current.list[0].id).toBe('fresh-0');
    });
    expect(tokens).toEqual([undefined, 'stale-token', undefined]);
    expect(result.current.loadingMore).toBe(false);
  });

  test('should reuse a search that is still fresh', async () => {
    const queryClient = createTestQueryClient();
    let calls = 0;
    const searchPlaces = {
      search: jest.fn(async () => {
        calls += 1;
        return {
          items: placeListFactory(5).map((place) => ({
            ...place,
            isSaved: false,
          })),
        };
      }),
    };
    const props = {
      searchPlaces,
      locationService: new LocationServiceSpy(),
      filterModel: {
        toFilterParam: () => ({ ordination: 'most-rated', types: [] }),
      },
      goBack: jest.fn(),
      navigate: jest.fn(),
    };

    const first = renderHookWithClient(
      () => useSearch(props as never),
      queryClient,
    );
    await first.result.current.searchTo('cafe');
    await waitFor(() => {
      expect(first.result.current.placeList).toHaveLength(5);
    });
    expect(calls).toBe(1);

    await first.result.current.searchTo('cafe');
    expect(calls).toBe(1);
  });

  test('should invalidate every place detail when the saved place id is omitted', async () => {
    const getPlaceDetails = new DetailsSpy();
    const queryClient = createTestQueryClient();
    const { result } = renderHookWithClient(
      () =>
        usePlaceDetails({
          id: 'place-9',
          getPlaceDetails,
        }),
      queryClient,
    );

    await waitFor(() => {
      expect(result.current.title).toBe('Cafe');
    });

    await invalidateAfterSavedPlaceChange(queryClient);

    await waitFor(() => {
      expect(getPlaceDetails.getCalled).toBe(2);
    });
  });

  test('should flatten a missing page cache to an empty list', () => {
    expect(flattenServicePages()).toEqual([]);
  });

  test('should reuse the home list when the same location opens the place list', async () => {
    const queryClient = createTestQueryClient();
    const listPlaces = new ListPlacesSpy(placeListFactory(5));
    const listRecommendations = new ListRecommendationsSpy();
    const locationService = new LocationServiceSpy();
    const navigate = jest.fn();

    const home = renderHookWithClient(
      () =>
        useHome({
          navigate,
          listPlaces,
          listRecommendations,
          locationService,
        }),
      queryClient,
    );

    await waitFor(() => {
      expect(home.result.current.placeList).toHaveLength(5);
    });
    expect(listPlaces.listCalled).toBe(1);
    home.unmount();

    const list = renderHookWithClient(
      () =>
        usePlaceList({
          navigate,
          origin: Origin.Places,
          listPlaces,
          listRecommendations,
          locationService,
        }),
      queryClient,
    );

    await waitFor(() => {
      expect(list.result.current.list).toHaveLength(5);
    });
    expect(listPlaces.listCalled).toBe(1);
  });

  test('should replace a short page when its prefetch reports search changed', async () => {
    const firstPage = placeListFactory(2);
    const refreshed = placeListFactory(2).map((place, index) => ({
      ...place,
      id: `fresh-${index}`,
    }));
    const extra = placeListFactory(2).map((place, index) => ({
      ...place,
      id: `extra-${index}`,
    }));
    const listPlaces = new ListPlacesSpy(firstPage);
    const tokens: Array<string | undefined> = [];
    listPlaces.list = jest.fn(async (_location, nextPageToken?: string) => {
      tokens.push(nextPageToken);
      if (nextPageToken === 'bad-token') {
        throw new SearchChangedError();
      }
      if (nextPageToken === 'fresh-token') {
        return { items: extra };
      }
      if (tokens.length > 1) {
        return { items: refreshed, nextPageToken: 'fresh-token' };
      }
      return { items: firstPage, nextPageToken: 'bad-token' };
    });

    const { result } = renderHookWithQueryClient(() =>
      usePlaceList({
        navigate: jest.fn(),
        origin: Origin.Places,
        listPlaces,
        listRecommendations: new ListRecommendationsSpy(),
        locationService: new LocationServiceSpy(),
      }),
    );

    await waitFor(() => {
      expect(result.current.list[0]?.id).toBe('fresh-0');
      expect(result.current.list).toHaveLength(4);
    });
    expect(tokens).toEqual([undefined, 'bad-token', undefined, 'fresh-token']);
  });

  test('should keep the restarted page when search changed happens again', async () => {
    const firstPage = placeListFactory(2);
    const refreshed = placeListFactory(2).map((place, index) => ({
      ...place,
      id: `fresh-${index}`,
    }));
    const tokens: Array<string | undefined> = [];
    let firstPages = 0;
    const listPlaces = new ListPlacesSpy(firstPage);
    listPlaces.list = jest.fn(async (_location, nextPageToken?: string) => {
      tokens.push(nextPageToken);
      if (nextPageToken) {
        throw new SearchChangedError();
      }
      firstPages += 1;
      if (firstPages > 1) {
        return { items: refreshed, nextPageToken: 'still-short' };
      }
      return { items: firstPage, nextPageToken: 'bad-token' };
    });

    const { result } = renderHookWithQueryClient(() =>
      usePlaceList({
        navigate: jest.fn(),
        origin: Origin.Places,
        listPlaces,
        listRecommendations: new ListRecommendationsSpy(),
        locationService: new LocationServiceSpy(),
      }),
    );

    await waitFor(() => {
      expect(result.current.list.map((place) => place.id)).toEqual([
        'fresh-0',
        'fresh-1',
      ]);
    });
    expect(firstPages).toBe(2);
    expect(tokens).toEqual([undefined, 'bad-token', undefined, 'still-short']);
  });

  test('should fetch a page that starts after the generation moves', async () => {
    const generationRef = { current: 1 };
    const firstPage = [
      { id: 'a', title: 'Short' },
      { id: 'b', title: 'Short' },
    ];
    const extraPage = [
      { id: 'c', title: 'Extra' },
      { id: 'd', title: 'Extra' },
    ];
    const { queryClient } = renderHookWithQueryClient(() =>
      usePagedServiceQuery({
        queryKey: ['generation-snapshot'],
        enabled: true,
        generationRef,
        fetchPage: async (token) => {
          if (token) {
            return { items: extraPage };
          }
          return { items: firstPage, nextPageToken: 'page-2' };
        },
      }),
    );

    await waitFor(() => {
      expect(queryClient.getQueryData(['generation-snapshot'])).toBeDefined();
    });

    generationRef.current = 2;
    const query = queryClient.getQueryCache().find({
      queryKey: ['generation-snapshot'],
    });
    const queryFn = query?.options.queryFn as
      | ((context: {
          pageParam: undefined;
        }) => Promise<{ items: Array<{ id: string }> }>)
      | undefined;
    if (!queryFn) {
      throw new Error('missing queryFn');
    }
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    const page = await queryFn({ pageParam: undefined });

    expect(page.items.map((item) => item.id)).toEqual(['a', 'b', 'c', 'd']);
  });

  test('should share recommendation models between Home and the place list', async () => {
    const recommendation = recommendationModelFactory();
    recommendation.imageUrl = 'https://photos.example/rec.jpg';
    const queryClient = createTestQueryClient();
    const listRecommendations = new ListRecommendationsSpy([recommendation]);
    const locationService = new LocationServiceSpy();
    const navigate = jest.fn();
    const homeProps = {
      navigate,
      listPlaces: new ListPlacesSpy(placeListFactory(5)),
      listRecommendations,
      locationService,
    };

    const home = renderHookWithClient(() => useHome(homeProps), queryClient);
    await waitFor(() => {
      expect(home.result.current.recommendations[0]?.imageUrl).toBe(
        'https://photos.example/rec.jpg',
      );
    });
    expect(listRecommendations.listCalled).toBe(1);
    home.unmount();

    const list = renderHookWithClient(
      () =>
        usePlaceList({
          navigate,
          origin: Origin.Recommendations,
          listPlaces: homeProps.listPlaces,
          listRecommendations,
          locationService,
        }),
      queryClient,
    );
    await waitFor(() => {
      expect(list.result.current.list[0]?.imageUri).toBe(
        'https://photos.example/rec.jpg',
      );
    });
    expect(list.result.current.list[0]).not.toHaveProperty('imageUrl');
    expect(listRecommendations.listCalled).toBe(1);
    list.unmount();

    const homeAgain = renderHookWithClient(
      () => useHome(homeProps),
      queryClient,
    );
    await waitFor(() => {
      expect(homeAgain.result.current.recommendations[0]?.imageUrl).toBe(
        'https://photos.example/rec.jpg',
      );
    });
    expect(listRecommendations.listCalled).toBe(1);
  });

  test('should read imageUrl on Home after the place list fetched recommendations', async () => {
    const recommendation = recommendationModelFactory();
    recommendation.imageUrl = 'https://photos.example/from-list.jpg';
    const queryClient = createTestQueryClient();
    const listRecommendations = new ListRecommendationsSpy([recommendation]);
    const locationService = new LocationServiceSpy();
    const navigate = jest.fn();
    const listPlaces = new ListPlacesSpy(placeListFactory(5));

    const list = renderHookWithClient(
      () =>
        usePlaceList({
          navigate,
          origin: Origin.Recommendations,
          listPlaces,
          listRecommendations,
          locationService,
        }),
      queryClient,
    );
    await waitFor(() => {
      expect(list.result.current.list[0]?.imageUri).toBe(
        'https://photos.example/from-list.jpg',
      );
    });
    expect(listRecommendations.listCalled).toBe(1);
    list.unmount();

    const home = renderHookWithClient(
      () =>
        useHome({
          navigate,
          listPlaces,
          listRecommendations,
          locationService,
        }),
      queryClient,
    );
    await waitFor(() => {
      expect(home.result.current.recommendations[0]?.imageUrl).toBe(
        'https://photos.example/from-list.jpg',
      );
    });
    expect(listRecommendations.listCalled).toBe(1);
  });

  test('should resolve a save when a cache refetch fails', async () => {
    const places = placeListFactory(5);
    const listPlaces = new ListPlacesSpy(places);
    listPlaces.list = jest
      .fn()
      .mockResolvedValueOnce({ items: places })
      .mockRejectedValueOnce(new Error('refetch failed'));
    const save = jest.fn().mockResolvedValue({ saved: true });
    const { result } = renderHookWithQueryClient(() => {
      const list = usePlaceList({
        navigate: jest.fn(),
        origin: Origin.Places,
        listPlaces,
        listRecommendations: new ListRecommendationsSpy(),
        locationService: new LocationServiceSpy(),
      });
      const mutation = useSavedPlaceMutation(save);
      return { list, mutation };
    });

    await waitFor(() => {
      expect(result.current.list.list).toHaveLength(5);
    });

    await expect(
      result.current.mutation.mutateAsync({ placeId: 'place-1' }),
    ).resolves.toEqual({ saved: true });
  });

  test('should schedule notifications on a timeout when queueMicrotask is unavailable', () => {
    jest.useFakeTimers();
    const original = global.queueMicrotask;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (global as any).queueMicrotask;
    const notify = jest.fn();

    scheduleQueryNotification(notify);
    expect(notify).not.toHaveBeenCalled();
    jest.runOnlyPendingTimers();
    expect(notify).toHaveBeenCalledTimes(1);

    global.queueMicrotask = original;
    jest.useRealTimers();
  });
});
