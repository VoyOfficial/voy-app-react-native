import { useRef, useState } from 'react';
import { LocationService } from '~/domain/protocols';
import { SearchPlaces } from '~/domain/useCases';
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
  const searchValueRef = useRef('');

  const filter = () => {
    setShowFilterOptions(!showFilterOptions);
  };

  const changeSearch = (value: string) => {
    setSearchValue(value);
    searchValueRef.current = value;
  };

  const searchTo = async (value: string) => {
    const { ordination, types } = filterModel.toFilterParam();
    try {
      const coordinates = await locationService.getCurrentPosition();
      const result = await searchPlaces.search(
        value,
        { ordination, types },
        {
          lat: coordinates.latitude.toString(),
          long: coordinates.longitude.toString(),
        },
      );

      nextPageTokenRef.current = result.nextPageToken;
      setPlaceList(mapPlaces(result.items));
    } catch {
      nextPageTokenRef.current = undefined;
      setPlaceList([]);
    }
  };

  const loadMore = async () => {
    const token = nextPageTokenRef.current;
    if (!token || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);

    const { ordination, types } = filterModel.toFilterParam();
    try {
      const coordinates = await locationService.getCurrentPosition();
      const result = await searchPlaces.search(
        searchValueRef.current,
        { ordination, types },
        {
          lat: coordinates.latitude.toString(),
          long: coordinates.longitude.toString(),
        },
        token,
      );

      nextPageTokenRef.current = result.nextPageToken;
      setPlaceList((prev) => [...prev, ...mapPlaces(result.items)]);
    } catch {
      // Keep existing items on loadMore failure.
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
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
