import { useEffect, useRef, useState } from 'react';
import { Routes } from '~/main/navigation';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { Place } from '../components/cardList';
import { GenericObject } from '../../main/types/genericObject';
import { placeQueryKeys, usePagedServiceQuery } from '../cache';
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

const emptyLocation: UserLocation = { lat: '', long: '' };

const usePlaceList = ({
  navigate,
  origin,
  listRecommendations,
  listPlaces,
  locationService,
}: Props): PlaceListViewModel => {
  const [location, setLocation] = useState<UserLocation | null>(null);
  const mountedRef = useRef(true);
  const currentLocation = location ?? emptyLocation;

  useEffect(() => {
    mountedRef.current = true;
    const loadLocation = async () => {
      const userLocation = await getUserLocation();
      if (!mountedRef.current) {
        return;
      }
      setLocation(userLocation);
    };
    loadLocation();
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const paged = usePagedServiceQuery<Place>({
    queryKey: placeQueryKeys.list(origin, currentLocation),
    enabled: location !== null,
    fetchPage: (token) =>
      getPlacesByOrigin(
        origin,
        listRecommendations,
        listPlaces,
        currentLocation,
        token,
      ),
    isCancelled: () => !mountedRef.current,
  });

  const getUserLocation = async (): Promise<UserLocation> => {
    try {
      const coordinates = await locationService.getCurrentPosition();
      return {
        lat: coordinates.latitude.toString(),
        long: coordinates.longitude.toString(),
      };
    } catch (error) {
      return emptyLocation;
    }
  };

  const showMoreDetails = (place: Place) => {
    navigate(Routes.PLACE_DETAILS, { place });
  };

  return {
    favorite: () => {},
    list: paged.isInitialError ? [] : paged.items,
    showMoreDetails,
    loadMore: paged.loadMore,
    loadingMore: paged.loadingMore,
    hasNextPage: location !== null && paged.hasNextPage,
  };
};

export default usePlaceList;
