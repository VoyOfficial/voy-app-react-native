import { FilterParam, Location } from '~/domain/params';
import { Origin } from '../placeList/origin';

const places = ['places'] as const;
const recommendations = ['recommendations'] as const;
const searches = ['search'] as const;
const details = ['place-details'] as const;

export type SearchRequest = {
  place: string;
  filterParam: FilterParam;
  location: Location;
};

export const placeQueryKeys = {
  places: () => places,
  recommendations: () => recommendations,
  searches: () => searches,
  details: () => details,
  list: (origin: Origin, location: Location) =>
    [...places, 'list', origin, location.lat, location.long] as const,
  homePlaces: (location: Location) =>
    [...places, 'home', location.lat, location.long] as const,
  homePlacesIdle: () => [...places, 'home', 'idle'] as const,
  homeRecommendations: (location: Location) =>
    [...recommendations, 'home', location.lat, location.long] as const,
  homeRecommendationsIdle: () => [...recommendations, 'home', 'idle'] as const,
  search: (request: SearchRequest) =>
    [
      ...searches,
      'places',
      request.place,
      request.filterParam.ordination,
      request.filterParam.types.join('|'),
      request.location.lat,
      request.location.long,
    ] as const,
  searchIdle: () => ['search-idle'] as const,
  detail: (id: string) => [...details, id] as const,
};
