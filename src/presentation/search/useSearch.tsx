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

const mapPlaces = (
  items: Array<{
    amountOfReviews: string;
    imageUri: string;
    location: string;
    myDistanceOfLocal: string;
    rating: string;
    title: string;
    id: string;
  }>,
): Array<Place> =>
  items.map((place) => ({
    amountOfReviews: place.amountOfReviews,
    imageUri: place.imageUri,
    location: place.location,
    myDistanceOfLocal: place.myDistanceOfLocal,
    rating: place.rating,
    title: place.title,
    id: place.id,
  }));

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
  const nextPageTokenRef = useRef<string | undefined>(undefined);
  const loadingMoreRef = useRef(false);
  const submittedSearchRef = useRef<SubmittedSearch | null>(null);
  const searchGenerationRef = useRef(0);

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

    try {
      const coordinates = await locationService.getCurrentPosition();
      const result = await searchPlaces.search(
        value,
        filterParam,
        {
          lat: coordinates.latitude.toString(),
          long: coordinates.longitude.toString(),
        },
      );

      if (generation !== searchGenerationRef.current) {
        return;
      }

      submittedSearchRef.current = { place: value, filterParam };
      nextPageTokenRef.current = result.nextPageToken;
      setPlaceList(mapPlaces(result.items));
    } catch {
      if (generation !== searchGenerationRef.current) {
        return;
      }
      submittedSearchRef.current = null;
      nextPageTokenRef.current = undefined;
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
      const coordinates = await locationService.getCurrentPosition();
      const result = await searchPlaces.search(
        submitted.place,
        submitted.filterParam,
        {
          lat: coordinates.latitude.toString(),
          long: coordinates.longitude.toString(),
        },
        token,
      );

      if (generation !== searchGenerationRef.current) {
        return;
      }

      nextPageTokenRef.current = result.nextPageToken;
      setPlaceList((prev) => [...prev, ...mapPlaces(result.items)]);
    } catch {
      // Keep existing items and token on loadMore failure.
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
    placeList,
    searchTo,
    searchValue,
    showFilterOptions,
    showMoreDetails,
  };
};

export default useSearch;
