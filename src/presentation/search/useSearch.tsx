import { useEffect, useRef, useState } from 'react';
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
  const shortPagePrefetchLengthRef = useRef<number | null>(null);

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

      // Commit location only with the winning search generation so loadMore
      // never pages with coordinates from a superseded in-flight search.
      locationRef.current = location;
      submittedSearchRef.current = { place: value, filterParam };
      const token = nextTokenAfterPage(result.items, result.nextPageToken);
      nextPageTokenRef.current = token;
      setHasNextPage(Boolean(token));
      setPlaceList(result.items);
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

  // FlatList onEndReached / Maestro swipe will not run when page 1 fits the
  // viewport. Prefetch once from the token ref so short pages still append.
  useEffect(() => {
    if (
      placeList.length === 0 ||
      placeList.length > SHORT_PAGE_ITEM_THRESHOLD ||
      !nextPageTokenRef.current ||
      loadingMoreRef.current ||
      shortPagePrefetchLengthRef.current === placeList.length
    ) {
      return;
    }
    shortPagePrefetchLengthRef.current = placeList.length;
    void loadMore();
  }, [placeList.length]);

  useEffect(() => {
    if (placeList.length === 0) {
      shortPagePrefetchLengthRef.current = null;
    }
  }, [placeList.length]);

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
