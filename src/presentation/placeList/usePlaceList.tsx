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

      // Prefetch page 2 before committing the list so CardList cannot race
      // short-page fill against loadingMoreRef / an in-flight page-1 paint.
      let items = response.items;
      let token = nextTokenAfterPage(
        response.items,
        response.nextPageToken,
      );

      // eslint-disable-next-line no-console
      console.log(
        `[voy-paging] placeList(${origin}) page1 items=${
          response.items.length
        } token=${token || '-'} rawToken=${response.nextPageToken || '-'}`,
      );

      if (
        token &&
        items.length > 0 &&
        items.length <= SHORT_PAGE_ITEM_THRESHOLD
      ) {
        // eslint-disable-next-line no-console
        console.log(`[voy-paging] placeList(${origin}) entering prefetch`);
        try {
          const more = await getPlacesByOrigin(
            origin,
            listRecommendations,
            listPlaces,
            userLocation,
            token,
          );
          if (more.items.length > 0) {
            items = [...items, ...more.items];
          }
          token = nextTokenAfterPage(more.items, more.nextPageToken);
          // eslint-disable-next-line no-console
          console.log(
            `[voy-paging] placeList(${origin}) prefetch items=${
              more.items.length
            } token=${token || '-'} total=${items.length}`,
          );
        } catch (error) {
          // eslint-disable-next-line no-console
          console.log(
            `[voy-paging] placeList(${origin}) prefetch error ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
        }
      }

      nextPageTokenRef.current = token;
      setHasNextPage(Boolean(token));
      setPlaces(items);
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
