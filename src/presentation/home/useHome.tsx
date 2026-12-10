import { useCallback, useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { LIST_STALE_TIME_MS, placeQueryKeys } from '../cache';
import { RecommendationProps } from '../recommendation/components/listRecommendation';
import { Place } from '../components/cardList';

export type HomeViewModel = {
  onSeeAll: (by: string) => void;
  favorite: () => void;
  showMoreDetails: (place: Place | RecommendationProps) => void;
  search: () => void;
  placeList: Array<Place>;
  recommendations: Array<RecommendationProps>;
  error: boolean;
  tryGetListAgain: () => Promise<void>;
  finding: boolean;
};

type GenericObject = { [key: string]: any };

type Props = {
  navigate: (routeName: string, params?: GenericObject | undefined) => void;
  listRecommendations: ListRecommendations;
  listPlaces: ListPlaces;
  locationService: LocationService;
};

type UserLocation = { lat: string; long: string };

const emptyLocation: UserLocation = { lat: '', long: '' };

function itemsOrEmpty<T>(
  data: T[] | undefined,
  isError: boolean,
  isFetching: boolean,
): T[] {
  if (isError && !isFetching) {
    return [];
  }

  return data ?? [];
}

const useHome = ({
  navigate,
  listRecommendations,
  listPlaces,
  locationService,
}: Props): HomeViewModel => {
  const queryClient = useQueryClient();
  const [locationError, setLocationError] = useState(false);
  const [retrying, setRetrying] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);

  useEffect(() => {
    getUserLocation();
  }, []);

  const placesQuery = useQuery({
    queryKey: userLocation
      ? placeQueryKeys.homePlaces(userLocation)
      : placeQueryKeys.homePlacesIdle(),
    enabled: userLocation !== null,
    staleTime: LIST_STALE_TIME_MS,
    retry: false,
    queryFn: async () => {
      const response = await listPlaces.list(userLocation as UserLocation);
      return response.items;
    },
  });

  const recommendationsQuery = useQuery({
    queryKey: userLocation
      ? placeQueryKeys.homeRecommendations(userLocation)
      : placeQueryKeys.homeRecommendationsIdle(),
    enabled: userLocation !== null,
    staleTime: LIST_STALE_TIME_MS,
    retry: false,
    queryFn: async () => {
      const response = await listRecommendations.list(
        userLocation as UserLocation,
      );
      return response.items;
    },
  });

  const getUserLocation = async () => {
    try {
      const coordinates = await locationService.getCurrentPosition();
      setUserLocation({
        lat: coordinates.latitude.toString(),
        long: coordinates.longitude.toString(),
      });
      setLocationError(false);
    } catch (error) {
      setLocationError(true);
      setUserLocation(emptyLocation);
    }
  };

  const placeList = itemsOrEmpty(
    placesQuery.data,
    placesQuery.isError,
    placesQuery.isFetching,
  );
  const recommendations = itemsOrEmpty(
    recommendationsQuery.data,
    recommendationsQuery.isError,
    recommendationsQuery.isFetching,
  );

  const listsInFlight =
    userLocation !== null &&
    (placesQuery.isFetching || recommendationsQuery.isFetching);
  const finding = userLocation === null || listsInFlight || retrying;

  const onSeeAll = (by: string) => {
    navigate('PlaceList', { by });
  };

  const favorite = () => {
    navigate('');
  };

  const showMoreDetails = (place: Place | RecommendationProps) => {
    navigate('PlaceDetails', { place });
  };

  const search = () => {
    navigate('Search');
  };

  const getError = useCallback(() => {
    if (locationError) return true;
    if (finding) return false;

    return placeList.length === 0 && recommendations.length === 0;
  }, [locationError, finding, placeList, recommendations]);

  const tryGetListAgain = async () => {
    if (locationError || !userLocation) {
      await getUserLocation();
      return;
    }

    const location = userLocation;
    const recommendationsKey = placeQueryKeys.homeRecommendations(location);
    const placesKey = placeQueryKeys.homePlaces(location);
    const recommendationsPending = listRecommendations.list(location);
    const placesPending = listPlaces.list(location);
    setRetrying(true);
    try {
      const [recommendationsResult, placesResult] = await Promise.all([
        recommendationsPending,
        placesPending,
      ]);
      queryClient.setQueryData(recommendationsKey, recommendationsResult.items);
      queryClient.setQueryData(placesKey, placesResult.items);
    } catch {
      queryClient.setQueryData(recommendationsKey, []);
      queryClient.setQueryData(placesKey, []);
    } finally {
      setRetrying(false);
    }
  };

  return {
    onSeeAll,
    recommendations,
    favorite,
    showMoreDetails,
    placeList,
    search,
    error: getError(),
    tryGetListAgain,
    finding,
  };
};

export default useHome;
