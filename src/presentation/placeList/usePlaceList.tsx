import { useEffect, useRef, useState } from 'react';
import { Routes } from '~/main/navigation';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { LocationService } from '~/domain/protocols';
import { Place } from '../components/cardList';
import { GenericObject } from '../../main/types/genericObject';

export type PlaceListViewModel = {
  list: Array<Place>;
  favorite: () => void;
  showMoreDetails: (place: Place) => void;
  loadMore: () => Promise<void>;
  loadingMore: boolean;
};

type Props = {
  navigate: (routeName: string, params?: GenericObject | undefined) => void;
  origin: Origin;
  listRecommendations: ListRecommendations;
  listPlaces: ListPlaces;
  locationService: LocationService;
};

export enum Origin {
  Recommendations = 'recommendations',
  Places = 'places',
}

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
  const nextPageTokenRef = useRef<string | undefined>(undefined);
  const loadingMoreRef = useRef(false);
  const locationRef = useRef<UserLocation>({ lat: '', long: '' });

  useEffect(() => {
    getPlaces();
  }, []);

  const getPlaces = async () => {
    try {
      const userLocation = await getUserLocation();
      locationRef.current = userLocation;
      const response = await getPlacesByOrigin(origin, userLocation);
      nextPageTokenRef.current = response.nextPageToken;
      setPlaces(response.items);
    } catch {
      nextPageTokenRef.current = undefined;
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

  const getPlacesByOrigin = async (
    by: Origin,
    location: UserLocation,
    nextPageToken?: string,
  ): Promise<{ items: Place[]; nextPageToken?: string }> => {
    if (by === Origin.Recommendations) {
      const recommendations = await listRecommendations.list(
        location,
        nextPageToken,
      );
      return {
        items: recommendations.items.map((rec) => ({
          id: rec.id,
          imageUri: rec.imageUrl,
          title: rec.title,
          location: rec.location,
          myDistanceOfLocal: rec.myDistanceOfLocal,
          amountOfReviews: '0',
          rating: rec.rating,
        })),
        nextPageToken: recommendations.nextPageToken,
      };
    }
    const placesData = await listPlaces.list(location, nextPageToken);
    return {
      items: placesData.items.map((place) => ({
        id: place.id,
        imageUri: place.imageUri,
        title: place.title,
        location: place.location,
        myDistanceOfLocal: place.myDistanceOfLocal,
        amountOfReviews: place.amountOfReviews,
        rating: place.rating,
      })),
      nextPageToken: placesData.nextPageToken,
    };
  };

  const loadMore = async () => {
    const token = nextPageTokenRef.current;
    if (!token || loadingMoreRef.current) return;

    loadingMoreRef.current = true;
    setLoadingMore(true);

    try {
      const response = await getPlacesByOrigin(
        origin,
        locationRef.current,
        token,
      );
      nextPageTokenRef.current = response.nextPageToken;
      setPlaces((prev) => [...prev, ...response.items]);
    } catch {
      // Keep existing items and token on loadMore failure.
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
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
  };
};

export default usePlaceList;
