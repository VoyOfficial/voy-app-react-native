import { waitFor } from '@testing-library/react-native';
import { SearchPlaces } from '~/domain/useCases';
import { PaginatedResult, SearchPlaceModel } from '~/domain/models';
import { FilterParam, Location } from '~/domain/params';
import { Filter, Ordination } from '~/domain/enums';
import { Coordinates, LocationService } from '~/domain/protocols';
import { renderHookWithQueryClient as renderHook } from '../helpers/queryClientWrapper';
import placeListFactory from '../helpers/placeListFactory';
import FilterModel from '../../../src/presentation/search/model/Filter';
import { useSearch } from '../../../src/presentation/search';

class SearchPlacesFake implements SearchPlaces {
  public place = '';
  public filterParam: FilterParam | undefined;
  public location: Location | undefined;
  public nextPageToken? = '';
  public list: SearchPlaceModel[] = [];
  public pages: PaginatedResult<SearchPlaceModel>[] = [];
  public callCount = 0;

  async search(
    place: string,
    { types, ordination }: FilterParam,
    location: Location,
    nextPageToken?: string | undefined,
  ): Promise<PaginatedResult<SearchPlaceModel>> {
    this.place = place;
    this.nextPageToken = nextPageToken;
    this.filterParam = { ordination, types };
    this.location = location;
    this.callCount += 1;

    if (this.pages.length > 0) {
      const pageIndex = nextPageToken ? 1 : 0;
      const page = this.pages[Math.min(pageIndex, this.pages.length - 1)];
      this.list = page.items;
      return page;
    }

    this.list = placeListFactory(5).map((item) => {
      return { ...item, isSaved: true };
    });

    return { items: this.list };
  }
}

class LocationServiceFake implements LocationService {
  public called = false;
  constructor(private readonly coordinates: Coordinates) {}
  requestPermission = async () => true;
  getCurrentPosition = async () => {
    this.called = true;
    return this.coordinates;
  };
}

const defaultCoords: Coordinates = {
  latitude: -29.385436,
  longitude: -50.877608,
};

const makeProps = (
  overrides: Partial<{
    searchPlaces: SearchPlaces;
    locationService: LocationService;
    filterModel: FilterModel;
    goBack: () => void;
    navigate: (routeName: string, params?: unknown) => void;
  }> = {},
) => ({
  searchPlaces: new SearchPlacesFake(),
  locationService: new LocationServiceFake(defaultCoords),
  filterModel: new FilterModel(),
  goBack: () => {},
  navigate: () => {},
  ...overrides,
});

const filterFrom = (filterParam: FilterParam) => {
  const filterModel = new FilterModel();
  const selectedOrder = filterModel.options.orderBy.list.find(
    (item) => item.label === filterParam.ordination,
  );

  if (selectedOrder) {
    filterModel.selectOrder(selectedOrder, filterModel.options);
  }

  filterParam.types.forEach((type) => {
    const option = filterModel.options.filterBy.list.find(
      (item) => item.label === type,
    );

    if (option) {
      filterModel.selectFilter(option, filterModel.options);
    }
  });

  return filterModel;
};

describe('Presentation: useSearch', () => {
  test('should update showFilterOptions to true when call filter function', async () => {
    const { result } = renderHook(() => useSearch(makeProps()));

    expect(result.current.showFilterOptions).toEqual(false);

    result.current.filter();

    await waitFor(() => {
      expect(result.current.showFilterOptions).toEqual(true);
    });
  });

  test('should update the searchValue correctly when call changeSearch function', async () => {
    const { result } = renderHook(() => useSearch(makeProps()));

    expect(result.current.searchValue).toEqual('');

    result.current.changeSearch('Restaurante');

    await waitFor(() => {
      expect(result.current.searchValue).toEqual('Restaurante');
    });
  });

  test('should obtain location then call search of SearchPlaces when searchTo runs', async () => {
    const searchPlaces = new SearchPlacesFake();
    const locationService = new LocationServiceFake(defaultCoords);
    const filterParam: FilterParam = {
      ordination: Ordination.MostCommented,
      types: [Filter.Restaurants],
    };
    const { result } = renderHook(() =>
      useSearch(
        makeProps({
          searchPlaces,
          locationService,
          filterModel: filterFrom(filterParam),
        }),
      ),
    );

    await result.current.searchTo('Malbec');

    expect(locationService.called).toBe(true);
    await waitFor(() => {
      expect(searchPlaces.place).toEqual('Malbec');
    });
    expect(searchPlaces.nextPageToken).toBeUndefined();
    expect(searchPlaces.filterParam).toEqual(filterParam);
    expect(searchPlaces.location).toEqual({
      lat: String(defaultCoords.latitude),
      long: String(defaultCoords.longitude),
    });
  });

  test('should get the placeList through of SearchPlaces when call searchTo function', async () => {
    const searchPlaces = new SearchPlacesFake();
    const filterParam: FilterParam = {
      ordination: Ordination.MostCommented,
      types: [Filter.Restaurants],
    };
    const { result } = renderHook(() =>
      useSearch(
        makeProps({
          searchPlaces,
          filterModel: filterFrom(filterParam),
        }),
      ),
    );

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(result.current.placeList).toEqual(searchPlaces.list);
    });
  });

  test('should auto-prefetch the next page when the first page is short', async () => {
    const firstPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const secondPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.pages = [
      { items: firstPage, nextPageToken: 'page-2' },
      { items: secondPage },
    ];
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(4);
      expect(searchPlaces.nextPageToken).toEqual('page-2');
      expect(searchPlaces.callCount).toBe(2);
    });
  });

  test('should prefetch page 2 before committing placeList (E2E short-page contract)', async () => {
    const firstPage = placeListFactory(2).map((item, index) => ({
      ...item,
      id: `p1-${index}`,
      title: `Page1-${index}`,
      isSaved: true,
    }));
    const secondPage = placeListFactory(2).map((item, index) => ({
      ...item,
      id: `p2-${index}`,
      title: index === 0 ? 'E2E Cafe Pet Friendly' : `Page2-${index}`,
      isSaved: true,
    }));

    const tokensSeen: Array<string | undefined> = [];
    const listLengthWhenCalled: number[] = [];
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.search = async (
      place,
      filterParam,
      location,
      nextPageToken,
    ) => {
      tokensSeen.push(nextPageToken);
      listLengthWhenCalled.push(result.current.placeList.length);
      searchPlaces.place = place;
      searchPlaces.filterParam = filterParam;
      searchPlaces.location = location;
      searchPlaces.nextPageToken = nextPageToken;
      searchPlaces.callCount += 1;
      if (nextPageToken) {
        return { items: secondPage };
      }
      return { items: firstPage, nextPageToken: 'page-2' };
    };

    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('cafe');

    await waitFor(() => {
      expect(tokensSeen).toEqual([undefined, 'page-2']);
    });
    // Prefetch must run before any list commit — mirrors Maestro needing title_2
    // without a scrollable FlatList.
    expect(listLengthWhenCalled).toEqual([0, 0]);
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(4);
      expect(result.current.placeList[2].title).toBe('E2E Cafe Pet Friendly');
      expect(result.current.hasNextPage).toBe(false);
    });
  });

  test('should keep page 1 when short-page prefetch fails', async () => {
    const firstPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.search = async (
      place,
      filterParam,
      location,
      nextPageToken,
    ) => {
      searchPlaces.callCount += 1;
      searchPlaces.nextPageToken = nextPageToken;
      if (nextPageToken) {
        throw new Error('page-2 unavailable');
      }
      return { items: firstPage, nextPageToken: 'page-2' };
    };

    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('cafe');

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(2);
      expect(searchPlaces.callCount).toBe(2);
      expect(result.current.hasNextPage).toBe(true);
    });
  });

  test('should append places when loadMore is called with nextPageToken', async () => {
    const firstPage = placeListFactory(5).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const secondPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.pages = [
      { items: firstPage, nextPageToken: 'page-2' },
      { items: secondPage },
    ];
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(5);
    });

    await result.current.loadMore();

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(7);
      expect(searchPlaces.nextPageToken).toEqual('page-2');
      expect(searchPlaces.callCount).toBe(2);
    });
  });

  test('should not call search again on loadMore when there is no nextPageToken', async () => {
    const searchPlaces = new SearchPlacesFake();
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('Malbec');
    await waitFor(() => {
      expect(searchPlaces.callCount).toBe(1);
    });

    await result.current.loadMore();

    expect(searchPlaces.callCount).toBe(1);
  });

  test('should loadMore with the submitted query even after changing the input', async () => {
    const firstPage = placeListFactory(5).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const secondPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.pages = [
      { items: firstPage, nextPageToken: 'page-2' },
      { items: secondPage },
    ];
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('Malbec');
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(5);
    });
    result.current.changeSearch('edited but not submitted');

    await result.current.loadMore();

    expect(searchPlaces.place).toEqual('Malbec');
    expect(searchPlaces.nextPageToken).toEqual('page-2');
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(7);
    });
  });

  test('should ignore stale loadMore after a new search starts', async () => {
    // 5 items avoids short-page auto-prefetch so we control loadMore timing.
    const firstSearch = placeListFactory(5).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const secondSearch = placeListFactory(3).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const searchPlaces = new SearchPlacesFake();
    const resolveLoadMore: {
      current: ((value: PaginatedResult<SearchPlaceModel>) => void) | null;
    } = { current: null };

    searchPlaces.search = async (
      place,
      filterParam,
      location,
      nextPageToken,
    ) => {
      searchPlaces.place = place;
      searchPlaces.filterParam = filterParam;
      searchPlaces.location = location;
      searchPlaces.nextPageToken = nextPageToken;
      searchPlaces.callCount += 1;

      if (nextPageToken) {
        return new Promise<PaginatedResult<SearchPlaceModel>>((resolve) => {
          resolveLoadMore.current = resolve;
        });
      }

      if (place === 'Second') {
        return { items: secondSearch };
      }

      return { items: firstSearch, nextPageToken: 'page-2' };
    };

    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('First');
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(5);
    });

    const loadMorePromise = result.current.loadMore();
    await result.current.searchTo('Second');

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(3);
    });

    resolveLoadMore.current?.({
      items: placeListFactory(2).map((item) => ({ ...item, isSaved: true })),
      nextPageToken: 'stale-token',
    });
    await loadMorePromise;

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(3);
      expect(result.current.loadingMore).toBe(false);
    });
  });

  test('should keep placeList when loadMore fails', async () => {
    const firstPage = placeListFactory(5).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.pages = [{ items: firstPage, nextPageToken: 'page-2' }];
    const originalSearch = searchPlaces.search.bind(searchPlaces);
    let calls = 0;
    searchPlaces.search = async (...args) => {
      calls += 1;
      if (calls > 1) {
        throw new Error('network');
      }
      return originalSearch(...args);
    };

    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('Malbec');
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(5);
    });

    await result.current.loadMore();

    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(5);
      expect(result.current.loadingMore).toBe(false);
    });
  });

  test('should clear placeList when locationService fails', async () => {
    class FailingLocation implements LocationService {
      requestPermission = async () => false;
      getCurrentPosition = async () => {
        throw new Error('denied');
      };
    }

    const searchPlaces = new SearchPlacesFake();
    const { result } = renderHook(() =>
      useSearch(
        makeProps({
          searchPlaces,
          locationService: new FailingLocation(),
        }),
      ),
    );

    await result.current.searchTo('Malbec');

    expect(searchPlaces.place).toEqual('');
    expect(result.current.placeList).toEqual([]);
  });

  test('should not let a stale search overwrite loadMore location', async () => {
    const stalePage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const winningPage = placeListFactory(3).map((item) => ({
      ...item,
      isSaved: true,
    }));
    const secondPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
    }));

    const resolveStaleGeo: {
      current: ((coords: Coordinates) => void) | null;
    } = { current: null };
    let geoCalls = 0;
    class RacingLocation implements LocationService {
      requestPermission = async () => true;
      getCurrentPosition = async () => {
        geoCalls += 1;
        if (geoCalls === 1) {
          return new Promise<Coordinates>((resolve) => {
            resolveStaleGeo.current = resolve;
          });
        }
        return { latitude: -30, longitude: -40 };
      };
    }

    const loadMoreLocations: Location[] = [];
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.search = async (
      place,
      filterParam,
      location,
      nextPageToken,
    ) => {
      searchPlaces.place = place;
      searchPlaces.filterParam = filterParam;
      searchPlaces.location = location;
      searchPlaces.nextPageToken = nextPageToken;
      searchPlaces.callCount += 1;

      if (nextPageToken) {
        loadMoreLocations.push(location);
        return { items: secondPage };
      }
      if (place === 'Winning') {
        return { items: winningPage, nextPageToken: 'page-2' };
      }
      return { items: stalePage, nextPageToken: 'page-2' };
    };

    const { result } = renderHook(() =>
      useSearch(
        makeProps({
          searchPlaces,
          locationService: new RacingLocation(),
        }),
      ),
    );

    const staleSearch = result.current.searchTo('Stale');
    await waitFor(() => {
      expect(geoCalls).toBe(1);
    });

    await result.current.searchTo('Winning');
    // Short winning page (3 items) auto-prefetches page 2 with winning location.
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(5);
      expect(loadMoreLocations).toEqual([{ lat: '-30', long: '-40' }]);
    });

    resolveStaleGeo.current?.({ latitude: -10, longitude: -20 });
    await staleSearch;

    expect(loadMoreLocations).toEqual([{ lat: '-30', long: '-40' }]);
  });

  test('should call navigate function correctly when call showMoreDetails function', async () => {
    const navigateSpy = jest.fn();
    const searchPlaces = new SearchPlacesFake();
    const filterParam: FilterParam = {
      ordination: Ordination.MostCommented,
      types: [Filter.Restaurants],
    };
    const { result } = renderHook(() =>
      useSearch(
        makeProps({
          searchPlaces,
          filterModel: filterFrom(filterParam),
          navigate: navigateSpy,
        }),
      ),
    );

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(result.current.placeList.length).toBeGreaterThan(0);
    });

    result.current.showMoreDetails(result.current.placeList[0]);

    expect(navigateSpy).toHaveBeenCalledTimes(1);
    expect(navigateSpy).toHaveBeenCalledWith('PlaceDetails', {
      place: result.current.placeList[0],
    });
  });

  test('should call the injected goBack function', () => {
    const goBack = jest.fn();
    const { result } = renderHook(() => useSearch(makeProps({ goBack })));

    result.current.goBack();

    expect(goBack).toHaveBeenCalledTimes(1);
  });

  test('should send MostRated and an empty types list on the first search', async () => {
    const searchPlaces = new SearchPlacesFake();
    const { result } = renderHook(() =>
      useSearch(makeProps({ searchPlaces, filterModel: new FilterModel() })),
    );

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(searchPlaces.filterParam).toEqual({
        ordination: Ordination.MostRated,
        types: [],
      });
    });
  });

  test('should send the selected ordination and types on the next submit', async () => {
    const searchPlaces = new SearchPlacesFake();
    const filterModel = new FilterModel();
    const { result } = renderHook(() =>
      useSearch(makeProps({ searchPlaces, filterModel })),
    );

    const optionByLabel = <T extends { label: string }>(
      list: T[],
      label: string,
    ) => {
      const option = list.find((item) => item.label === label);

      if (!option) {
        throw new Error(`missing option ${label}`);
      }

      return option;
    };

    filterModel.selectOrder(
      optionByLabel(filterModel.options.orderBy.list, Ordination.MostCommented),
      filterModel.options,
    );
    filterModel.selectFilter(
      optionByLabel(filterModel.options.filterBy.list, Filter.Hotels),
      filterModel.options,
    );
    filterModel.selectFilter(
      optionByLabel(filterModel.options.filterBy.list, Filter.NightLife),
      filterModel.options,
    );

    expect(searchPlaces.filterParam).toBeUndefined();

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(searchPlaces.filterParam).toEqual({
        ordination: Ordination.MostCommented,
        types: [Filter.Hotels, Filter.NightLife],
      });
    });
  });

  test('should not call searchPlaces.search when changeSearch receives 1, 2 or 3 characters', async () => {
    const searchPlaces = new SearchPlacesFake();
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    result.current.changeSearch('a');
    result.current.changeSearch('ab');
    result.current.changeSearch('abc');

    await waitFor(() => {
      expect(result.current.searchValue).toEqual('abc');
    });

    expect(searchPlaces.place).toEqual('');
    expect(searchPlaces.filterParam).toBeUndefined();
  });

  test('should not request another page before a search is submitted', async () => {
    const searchPlaces = new SearchPlacesFake();
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.loadMore();

    expect(searchPlaces.callCount).toBe(0);
    expect(result.current.placeList).toEqual([]);
  });

  test('should ignore a slow search that finishes after a newer one', async () => {
    const slowPage = placeListFactory(5).map((item) => ({
      ...item,
      isSaved: true,
      title: 'Slow',
    }));
    const fastPage = placeListFactory(3).map((item) => ({
      ...item,
      isSaved: true,
      title: 'Fast',
    }));
    const searchPlaces = new SearchPlacesFake();
    let resolveSlow:
      | ((value: PaginatedResult<SearchPlaceModel>) => void)
      | undefined;

    searchPlaces.search = async (
      place,
      filterParam,
      location,
      nextPageToken,
    ) => {
      searchPlaces.place = place;
      searchPlaces.filterParam = filterParam;
      searchPlaces.location = location;
      searchPlaces.nextPageToken = nextPageToken;
      searchPlaces.callCount += 1;
      if (place === 'Slow') {
        return new Promise((resolve) => {
          resolveSlow = resolve;
        });
      }
      return { items: fastPage };
    };

    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));
    const slowSearch = result.current.searchTo('Slow');

    await waitFor(() => {
      expect(searchPlaces.place).toEqual('Slow');
    });

    await result.current.searchTo('Fast');
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(3);
    });

    if (resolveSlow) {
      resolveSlow({ items: slowPage, nextPageToken: 'stale' });
    }
    await slowSearch;

    expect(result.current.placeList.map((place) => place.title)).toEqual([
      'Fast',
      'Fast',
      'Fast',
    ]);
  });

  test('should clear the list when the search service fails and retry that search', async () => {
    let calls = 0;
    const searchPlaces = new SearchPlacesFake();
    searchPlaces.search = async () => {
      calls += 1;
      throw new Error('search down');
    };
    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(calls).toBe(1);
      expect(result.current.placeList).toEqual([]);
    });

    await result.current.searchTo('Malbec');

    await waitFor(() => {
      expect(calls).toBe(2);
      expect(result.current.placeList).toEqual([]);
    });
  });

  test('should refetch a superseded search instead of showing its short page', async () => {
    const firstPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
      title: 'Short',
    }));
    const extraPage = placeListFactory(2).map((item) => ({
      ...item,
      isSaved: true,
      title: 'Extra',
    }));
    const otherPage = placeListFactory(3).map((item) => ({
      ...item,
      isSaved: true,
      title: 'Other',
    }));
    const searchPlaces = new SearchPlacesFake();
    let releasePrefetch: (() => void) | undefined;
    let heldPrefetch = false;
    const calls: Array<string | undefined> = [];

    searchPlaces.search = async (
      place,
      _filterParam,
      _location,
      nextPageToken,
    ) => {
      calls.push(`${place}:${nextPageToken ?? ''}`);
      searchPlaces.callCount += 1;
      if (place === 'Other') {
        return { items: otherPage };
      }
      if (nextPageToken && !heldPrefetch) {
        heldPrefetch = true;
        await new Promise<void>((resolve) => {
          releasePrefetch = resolve;
        });
      }
      if (nextPageToken) {
        return { items: extraPage };
      }
      return { items: firstPage, nextPageToken: 'page-2' };
    };

    const { result } = renderHook(() => useSearch(makeProps({ searchPlaces })));
    const firstSearch = result.current.searchTo('Cafe');
    await waitFor(() => {
      expect(calls).toContain('Cafe:page-2');
    });

    await result.current.searchTo('Other');
    await waitFor(() => {
      expect(result.current.placeList).toHaveLength(3);
    });
    releasePrefetch?.();
    await firstSearch;
    const callsBeforeRepeat = calls.length;

    const repeat = result.current.searchTo('Cafe');
    await new Promise((resolve) => {
      setTimeout(resolve, 0);
    });
    await repeat;
    await waitFor(() => {
      expect(result.current.placeList.map((place) => place.title)).toEqual([
        'Short',
        'Short',
        'Extra',
        'Extra',
      ]);
    });
    expect(calls.length).toBeGreaterThan(callsBeforeRepeat);
    expect(calls.filter((call) => call === 'Cafe:')).toHaveLength(2);
    expect(calls.filter((call) => call === 'Cafe:page-2')).toHaveLength(2);
  });
});
