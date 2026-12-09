import { useRef, useState } from 'react';
import { LocationService } from '~/domain/protocols';
import { SearchPlaces } from '~/domain/useCases';
import { FilterParam } from '~/domain/params';
import { Routes } from '~/main/navigation';
import { GenericObject } from '../../main/types/genericObject';
import { Place } from '../components/cardList';
import FilterModel from './model/Filter';
import { SearchViewModel } from './search';

type Props = {
  searchPlaces: SearchPlaces;
  locationService: LocationService;
  filterModel: FilterModel;
  goBack: () => void;
  navigate: (routeName: string, params?: GenericObject | undefined) => void;
};

type SubmittedSearch = {
  place: string;
  filterParam: FilterParam;
};

type UserLocation = { lat: string; long: string };

/** First pages this small cannot fill the list viewport — prefetch page 2. */
const SHORT_PAGE_ITEM_THRESHOLD = 4;

const nextTokenAfterPage = (
  items: unknown[],
  nextPageToken?: string,
): string | undefined => (items.length === 0 ? undefined : nextPageToken);

const useSearch = ({
  searchPlaces,
  locationService,
  filterModel,
  goBack,
  navigate,
}: Props): SearchViewModel => {
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [placeList, setPlaceList] = useState<Array<Place>>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const nextPageTokenRef = useRef<string | undefined>(undefined);
  const loadingMoreRef = useRef(false);
  const submittedSearchRef = useRef<SubmittedSearch | null>(null);
  const searchGenerationRef = useRef(0);
  const locationRef = useRef<UserLocation>({ lat: '', long: '' });

  const filter = () => {
    setShowFilterOptions(!showFilterOptions);
  };

  const changeSearch = (value: string) => {
    setSearchValue(value);
  };

  const searchTo = async (value: string) => {
    const filterParam = filterModel.toFilterParam();
    const generation = ++searchGenerationRef.current;
    nextPageTokenRef.current = undefined;
    loadingMoreRef.current = false;
    setLoadingMore(false);
    setHasNextPage(false);

    try {
      const coordinates = await locationService.getCurrentPosition();
      const location = {
        lat: coordinates.latitude.toString(),
        long: coordinates.longitude.toString(),
      };
      const result = await searchPlaces.search(value, filterParam, location);

      if (generation !== searchGenerationRef.current) {
        return;
      }

      // Prefetch page 2 before any list setState so CardList layout/effects
      // cannot race loadingMoreRef or swallow the follow-up request. Maestro
      // cannot scroll a non-scrollable FlatList, so short pages must arrive
      // already filled.
      let items = result.items;
      let token = nextTokenAfterPage(result.items, result.nextPageToken);

      // eslint-disable-next-line no-console
      console.log(
        `[voy-paging] search page1 items=${result.items.length} token=${
          token || '-'
        } rawToken=${result.nextPageToken || '-'}`,
      );

      if (
        token &&
        items.length > 0 &&
        items.length <= SHORT_PAGE_ITEM_THRESHOLD
      ) {
        // eslint-disable-next-line no-console
        console.log('[voy-paging] search entering prefetch');
        try {
          const more = await searchPlaces.search(
            value,
            filterParam,
            location,
            token,
          );
          if (generation !== searchGenerationRef.current) {
            return;
          }
          if (more.items.length > 0) {
            items = [...items, ...more.items];
          }
          token = nextTokenAfterPage(more.items, more.nextPageToken);
          // eslint-disable-next-line no-console
          console.log(
            `[voy-paging] search prefetch items=${more.items.length} token=${
              token || '-'
            } total=${items.length}`,
          );
        } catch (error) {
          // eslint-disable-next-line no-console
          console.log(
            `[voy-paging] search prefetch error ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
        }
      }

      if (generation !== searchGenerationRef.current) {
        return;
      }

      locationRef.current = location;
      submittedSearchRef.current = { place: value, filterParam };
      nextPageTokenRef.current = token;
      setHasNextPage(Boolean(token));
      setPlaceList(items);
    } catch {
      if (generation !== searchGenerationRef.current) {
        return;
      }
      submittedSearchRef.current = null;
      nextPageTokenRef.current = undefined;
      setHasNextPage(false);
      setPlaceList([]);
    }
  };

  const loadMore = async () => {
    const token = nextPageTokenRef.current;
    const submitted = submittedSearchRef.current;
    if (!token || !submitted || loadingMoreRef.current) return;

    const generation = searchGenerationRef.current;
    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const result = await searchPlaces.search(
        submitted.place,
        submitted.filterParam,
        locationRef.current,
        token,
      );

      if (generation !== searchGenerationRef.current) {
        return;
      }

      const nextToken = nextTokenAfterPage(
        result.items,
        result.nextPageToken,
      );
      nextPageTokenRef.current = nextToken;
      setHasNextPage(Boolean(nextToken));
      if (result.items.length > 0) {
        setPlaceList((prev) => [...prev, ...result.items]);
      }
    } catch {
    } finally {
      if (generation === searchGenerationRef.current) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  };

  const showMoreDetails = (place: Place) => {
    navigate(Routes.PLACE_DETAILS, { place });
  };

  const back = () => {
    goBack();
  };

  return {
    changeSearch,
    filter,
    goBack: back,
    loadMore,
    loadingMore,
    hasNextPage,
    placeList,
    searchTo,
    searchValue,
    showFilterOptions,
    showMoreDetails,
  };
};

export default useSearch;
