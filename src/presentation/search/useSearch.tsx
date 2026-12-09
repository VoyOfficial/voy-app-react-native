import { useRef, useState } from 'react';
import { LocationService } from '~/domain/protocols';
import { SearchPlaces } from '~/domain/useCases';
import { FilterParam } from '~/domain/params';
import { Routes } from '~/main/navigation';
import { GenericObject } from '../../main/types/genericObject';
import { Place } from '../components/cardList';
import {
  appendShortPageIfNeeded,
  nextTokenAfterPage,
} from '../helpers/paging';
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

      const paged = await appendShortPageIfNeeded(
        result,
        (token) => searchPlaces.search(value, filterParam, location, token),
        () => generation !== searchGenerationRef.current,
      );

      if (generation !== searchGenerationRef.current) {
        return;
      }

      locationRef.current = location;
      submittedSearchRef.current = { place: value, filterParam };
      nextPageTokenRef.current = paged.nextPageToken;
      setHasNextPage(Boolean(paged.nextPageToken));
      setPlaceList(paged.items);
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
