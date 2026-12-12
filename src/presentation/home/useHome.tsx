import { useCallback, useEffect, useState } from 'react';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { placeQueryKeys, usePagedServiceQuery } from '../cache';
import { RecommendationProps } from '../recommendation/components/listRecommendation';
import { Place } from '../components/cardList';
import { Origin } from '../placeList/origin';

export type HomeViewModel = {
  onSeeAll: (by: string) => void;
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

const useHome = ({
  navigate,
  listRecommendations,
  listPlaces,
  locationService,
}: Props): HomeViewModel => {
  const [locationError, setLocationError] = useState(false);
  const [userLocation, setUserLocation] = useState<UserLocation | null>(null);
  const location = userLocation ?? emptyLocation;

  useEffect(() => {
    getUserLocation();
  }, []);

  const placesQuery = usePagedServiceQuery<Place>({
    queryKey: placeQueryKeys.list(Origin.Places, location),
    enabled: userLocation !== null,
    fetchPage: async (token) => {
      const response = await listPlaces.list(location, token);
      return {
        items: response.items,
        nextPageToken: response.nextPageToken,
      };
    },
  });

  const recommendationsQuery = usePagedServiceQuery<RecommendationProps>({
    queryKey: placeQueryKeys.list(Origin.Recommendations, location),
    enabled: userLocation !== null,
    fetchPage: async (token) => {
      const response = await listRecommendations.list(location, token);
      return {
        items: response.items,
        nextPageToken: response.nextPageToken,
      };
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

  const placeList = placesQuery.items;
  const recommendations = recommendationsQuery.items;
  const finding =
    userLocation === null ||
    placesQuery.isPending ||
    recommendationsQuery.isPending;

  const onSeeAll = (by: string) => {
    navigate('PlaceList', { by });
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

    await Promise.allSettled([
      placesQuery.refetch(),
      recommendationsQuery.refetch(),
    ]);
  };

  return {
    onSeeAll,
    recommendations,
    showMoreDetails,
    placeList,
    search,
    error: getError(),
    tryGetListAgain,
    finding,
  };
};

export default useHome;
