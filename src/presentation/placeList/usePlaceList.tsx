import { useEffect, useRef, useState } from 'react';
import { Routes } from '~/main/navigation';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { Place } from '../components/cardList';
import { GenericObject } from '../../main/types/genericObject';
import {
  appendShortPageIfNeeded,
  nextTokenAfterPage,
} from '../helpers/paging';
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
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    getPlaces();
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const getPlaces = async () => {
    try {
      const userLocation = await getUserLocation();
      if (!mountedRef.current) {
        return;
      }
      locationRef.current = userLocation;
      const response = await getPlacesByOrigin(
        origin,
        listRecommendations,
        listPlaces,
        userLocation,
      );

      if (!mountedRef.current) {
        return;
      }

      const paged = await appendShortPageIfNeeded(
        response,
        (token) =>
          getPlacesByOrigin(
            origin,
            listRecommendations,
            listPlaces,
            userLocation,
            token,
          ),
        () => !mountedRef.current,
      );

      if (!mountedRef.current) {
        return;
      }

      nextPageTokenRef.current = paged.nextPageToken;
      setHasNextPage(Boolean(paged.nextPageToken));
      setPlaces(paged.items);
    } catch {
      if (!mountedRef.current) {
        return;
      }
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
      if (!mountedRef.current) {
        return;
      }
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
      if (mountedRef.current) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  };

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
