import { useEffect, useRef, useState } from 'react';
import { Routes } from '~/main/navigation';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { Place } from '../components/cardList';
import { RecommendationProps } from '../recommendation/components/listRecommendation';
import { GenericObject } from '../../main/types/genericObject';
import { placeQueryKeys, usePagedServiceQuery } from '../cache';
import getPlacesByOrigin, {
  RecommendationsMapper,
} from './helpers/getPlacesByOrigin';
import { Origin } from './origin';

export { Origin };

export type PlaceListViewModel = {
  list: Array<Place>;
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

  const placesPaged = usePagedServiceQuery<Place>({
    queryKey: placeQueryKeys.list(Origin.Places, currentLocation),
    enabled: location !== null && origin === Origin.Places,
    fetchPage: (token) =>
      getPlacesByOrigin(
        Origin.Places,
        listRecommendations,
        listPlaces,
        currentLocation,
        token,
      ),
    isCancelled: () => !mountedRef.current,
  });

  const recommendationsPaged = usePagedServiceQuery<RecommendationProps>({
    queryKey: placeQueryKeys.list(Origin.Recommendations, currentLocation),
    enabled: location !== null && origin === Origin.Recommendations,
    fetchPage: async (token) => {
      const response = await listRecommendations.list(currentLocation, token);
      return {
        items: response.items,
        nextPageToken: response.nextPageToken,
      };
    },
    isCancelled: () => !mountedRef.current,
  });

  const active =
    origin === Origin.Recommendations ? recommendationsPaged : placesPaged;
  const list = active.isInitialError
    ? []
    : origin === Origin.Recommendations
    ? new RecommendationsMapper(recommendationsPaged.items).toPlaces()
    : placesPaged.items;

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
    list,
    showMoreDetails,
    loadMore: active.loadMore,
    loadingMore: active.loadingMore,
    hasNextPage: location !== null && active.hasNextPage,
  };
};

export default usePlaceList;
