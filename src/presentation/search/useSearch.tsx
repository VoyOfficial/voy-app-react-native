import { useRef, useState } from 'react';
import { InfiniteData, useQueryClient } from '@tanstack/react-query';
import { LocationService } from '~/domain/protocols';
import { SearchPlaces } from '~/domain/useCases';
import { Routes } from '~/main/navigation';
import { GenericObject } from '../../main/types/genericObject';
import { Place } from '../components/cardList';
import {
  LIST_STALE_TIME_MS,
  SearchRequest,
  ServicePage,
  fetchPagedServicePage,
  flattenServicePages,
  placeQueryKeys,
  usePagedServiceQuery,
} from '../cache';
import FilterModel from './model/Filter';
import { SearchViewModel } from './search';

type Props = {
  searchPlaces: SearchPlaces;
  locationService: LocationService;
  filterModel: FilterModel;
  goBack: () => void;
  navigate: (routeName: string, params?: GenericObject | undefined) => void;
};

type UserLocation = { lat: string; long: string };

const useSearch = ({
  searchPlaces,
  locationService,
  filterModel,
  goBack,
  navigate,
}: Props): SearchViewModel => {
  const queryClient = useQueryClient();
  const [showFilterOptions, setShowFilterOptions] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [submitted, setSubmitted] = useState<SearchRequest | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const generationRef = useRef(0);
  const previousListRef = useRef<Place[]>([]);
  const [, setDataVersion] = useState(0);

  const paged = usePagedServiceQuery<Place>({
    queryKey: submitted
      ? placeQueryKeys.search(submitted)
      : placeQueryKeys.searchIdle(),
    enabled: submitted !== null,
    fetchPage: (token) => {
      const request = submitted as SearchRequest;
      return searchPlaces.search(
        request.place,
        request.filterParam,
        request.location,
        token,
      );
    },
  });

  const observedList =
    submitted && paged.isFetched && !paged.isInitialError ? paged.items : null;
  const placeList = searchFailed ? [] : observedList ?? previousListRef.current;

  if (searchFailed) {
    previousListRef.current = [];
  } else if (observedList) {
    previousListRef.current = observedList;
  }

  const publishList = (items: Place[]) => {
    previousListRef.current = items;
    setDataVersion((version) => version + 1);
  };

  const filter = () => {
    setShowFilterOptions(!showFilterOptions);
  };

  const changeSearch = (value: string) => {
    setSearchValue(value);
  };

  const searchTo = async (value: string) => {
    const generation = ++generationRef.current;
    const filterParam = filterModel.toFilterParam();
    setSearchFailed(false);

    try {
      const coordinates = await locationService.getCurrentPosition();
      if (generation !== generationRef.current) {
        return;
      }

      const location: UserLocation = {
        lat: coordinates.latitude.toString(),
        long: coordinates.longitude.toString(),
      };
      const request: SearchRequest = { place: value, filterParam, location };
      setSubmitted(request);

      const data = await queryClient.fetchInfiniteQuery({
        queryKey: placeQueryKeys.search(request),
        initialPageParam: undefined as string | undefined,
        staleTime: LIST_STALE_TIME_MS,
        retry: false,
        queryFn: ({ pageParam }) =>
          fetchPagedServicePage(
            pageParam,
            (token) => searchPlaces.search(value, filterParam, location, token),
            () => generation !== generationRef.current,
          ),
        getNextPageParam: (lastPage: { nextPageToken?: string }) =>
          lastPage.nextPageToken,
      });

      if (generation !== generationRef.current) {
        return;
      }

      publishList(flattenServicePages(data));
    } catch {
      if (generation !== generationRef.current) {
        return;
      }
      setSubmitted(null);
      setSearchFailed(true);
      publishList([]);
    }
  };

  const showMoreDetails = (place: Place) => {
    navigate(Routes.PLACE_DETAILS, { place });
  };

  const loadMore = async () => {
    const request = submitted;
    const generation = generationRef.current;
    if (!request) {
      return;
    }

    await paged.loadMore();

    if (generation !== generationRef.current) {
      return;
    }

    const cached = queryClient.getQueryData<InfiniteData<ServicePage<Place>>>(
      placeQueryKeys.search(request),
    );

    if (!cached) {
      return;
    }

    publishList(flattenServicePages(cached));
  };

  const back = () => {
    goBack();
  };

  return {
    changeSearch,
    filter,
    goBack: back,
    loadMore,
    loadingMore: paged.loadingMore,
    hasNextPage:
      submitted !== null &&
      !searchFailed &&
      paged.isFetched &&
      paged.hasNextPage,
    placeList,
    searchTo,
    searchValue,
    showFilterOptions,
    showMoreDetails,
  };
};

export default useSearch;
