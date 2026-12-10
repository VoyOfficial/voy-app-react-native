import { useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { LocationService } from '~/domain/protocols';
import { SearchPlaces } from '~/domain/useCases';
import { Routes } from '~/main/navigation';
import { GenericObject } from '../../main/types/genericObject';
import { Place } from '../components/cardList';
import { SearchRequest, placeQueryKeys, usePagedServiceQuery } from '../cache';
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
  const generation = generationRef.current;
  const request = submitted;

  const paged = usePagedServiceQuery<Place>({
    queryKey: request
      ? placeQueryKeys.search(request)
      : placeQueryKeys.searchIdle(),
    enabled: request !== null,
    keepPrevious: true,
    fetchPage: (token) => {
      if (!request) {
        return Promise.resolve({ items: [] });
      }
      return searchPlaces.search(
        request.place,
        request.filterParam,
        request.location,
        token,
      );
    },
    isCancelled: () => generationRef.current !== generation,
  });

  const placeList = searchFailed || paged.isInitialError ? [] : paged.items;

  const filter = () => {
    setShowFilterOptions(!showFilterOptions);
  };

  const changeSearch = (value: string) => {
    setSearchValue(value);
  };

  const searchTo = async (value: string) => {
    const nextGeneration = ++generationRef.current;
    const filterParam = filterModel.toFilterParam();

    try {
      const coordinates = await locationService.getCurrentPosition();
      if (nextGeneration !== generationRef.current) {
        return;
      }

      const location: UserLocation = {
        lat: coordinates.latitude.toString(),
        long: coordinates.longitude.toString(),
      };
      setSearchFailed(false);
      const nextRequest: SearchRequest = {
        place: value,
        filterParam,
        location,
      };
      setSubmitted(nextRequest);
      const queryKey = placeQueryKeys.search(nextRequest);
      if (queryClient.getQueryState(queryKey)?.status === 'error') {
        await queryClient.refetchQueries({ queryKey, type: 'all' });
      }
    } catch {
      if (nextGeneration !== generationRef.current) {
        return;
      }
      setSubmitted(null);
      setSearchFailed(true);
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
    loadMore: paged.loadMore,
    loadingMore: paged.loadingMore,
    hasNextPage:
      request !== null && !searchFailed && paged.isFetched && paged.hasNextPage,
    placeList,
    searchTo,
    searchValue,
    showFilterOptions,
    showMoreDetails,
  };
};

export default useSearch;
