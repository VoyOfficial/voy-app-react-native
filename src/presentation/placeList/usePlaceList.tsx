import { useEffect, useRef, useState } from 'react';
import { Routes } from '~/main/navigation';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { Place } from '../components/cardList';
import { GenericObject } from '../../main/types/genericObject';
import getPlacesByOrigin from './helpers/getPlacesByOrigin';
import { Origin } from './origin';

export { Origin };

export type PlaceListViewModel = {
  list: Array<Place>;
  favorite: () => void;
  showMoreDetails: (place: Place) => void;
  loadMore: () => Promise<void>;
  loadingMore: boolean;
  hasNextPage: boolean;
};

type Props = {
  navigate: (routeName: string, params?: GenericObject | undefined) => void;
  origin: Origin;
  listRecommendations: ListRecommendations;
  listPlaces: ListPlaces;
  locationService: LocationService;
};

type UserLocation = { lat: string; long: string };

/** First pages this small cannot fill the list viewport — prefetch page 2. */
const SHORT_PAGE_ITEM_THRESHOLD = 4;

const nextTokenAfterPage = (
  items: unknown[],
  nextPageToken?: string,
): string | undefined => (items.length === 0 ? undefined : nextPageToken);

const usePlaceList = ({
  navigate,
  origin,
  listRecommendations,
  listPlaces,
  locationService,
}: Props): PlaceListViewModel => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasNextPage, setHasNextPage] = useState(false);
  const nextPageTokenRef = useRef<string | undefined>(undefined);
  const loadingMoreRef = useRef(false);
  const locationRef = useRef<UserLocation>({ lat: '', long: '' });
  const shortPagePrefetchLengthRef = useRef<number | null>(null);

  useEffect(() => {
    getPlaces();
  }, []);

  const getPlaces = async () => {
    try {
      const userLocation = await getUserLocation();
      locationRef.current = userLocation;
      const response = await getPlacesByOrigin(
        origin,
        listRecommendations,
        listPlaces,
        userLocation,
      );
      const token = nextTokenAfterPage(
        response.items,
        response.nextPageToken,
      );
      nextPageTokenRef.current = token;
      setHasNextPage(Boolean(token));
      setPlaces(response.items);
    } catch {
      nextPageTokenRef.current = undefined;
      setHasNextPage(false);
      setPlaces([]);
    }
  };

  const getUserLocation = async (): Promise<UserLocation> => {
    try {
      const coordinates = await locationService.getCurrentPosition();
      return {
        lat: coordinates.latitude.toString(),
        long: coordinates.longitude.toString(),
      };
    } catch (error) {
      return { lat: '', long: '' };
    }
  };

  const loadMore = async () => {
    const token = nextPageTokenRef.current;
    if (!token || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const response = await getPlacesByOrigin(
        origin,
        listRecommendations,
        listPlaces,
        locationRef.current,
        token,
      );
      const nextToken = nextTokenAfterPage(
        response.items,
        response.nextPageToken,
      );
      nextPageTokenRef.current = nextToken;
      setHasNextPage(Boolean(nextToken));
      if (response.items.length > 0) {
        setPlaces((prev) => [...prev, ...response.items]);
      }
    } catch {
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  };

  // FlatList onEndReached / Maestro swipe will not run when page 1 fits the
  // viewport. Prefetch once from the token ref so short pages still append.
  useEffect(() => {
    if (
      places.length === 0 ||
      places.length > SHORT_PAGE_ITEM_THRESHOLD ||
      !nextPageTokenRef.current ||
      loadingMoreRef.current ||
      shortPagePrefetchLengthRef.current === places.length
    ) {
      return;
    }
    shortPagePrefetchLengthRef.current = places.length;
    void loadMore();
  }, [places.length]);

  useEffect(() => {
    if (places.length === 0) {
      shortPagePrefetchLengthRef.current = null;
    }
  }, [places.length]);

  const showMoreDetails = (place: Place) => {
    navigate(Routes.PLACE_DETAILS, { place });
  };

  return {
    favorite: () => {},
    list: places,
    showMoreDetails,
    loadMore,
    loadingMore,
    hasNextPage,
  };
};

export default usePlaceList;
