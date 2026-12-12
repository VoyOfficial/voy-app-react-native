import { SearchPlaces } from '~/domain/useCases';
import { FilterParam, Location } from '~/domain/params';
import { PaginatedResult, SearchPlaceModel } from '~/domain/models';
import { AnalyticsTracker } from '~/domain/analytics';
import { HttpPostClient, HttpStatusCode } from '../http';
import { NoAccessError, UnexpectedError } from '../errors';
import {
  ApiNearbyPlace,
  buildUrlWithQuery,
  mapApiNearbyPlaceToSearchPlaceModel,
  mapNearbyPlacesResponse,
  throwIfSearchChanged,
} from '../helpers';

export default class RemoteSearchPlaces implements SearchPlaces {
  constructor(
    readonly url: string,
    readonly httpPostClient: HttpPostClient,
    private readonly analytics: AnalyticsTracker,
  ) {}

  async search(
    place: string,
    { types, ordination }: FilterParam,
    location: Location,
    nextPageToken?: string,
  ): Promise<PaginatedResult<SearchPlaceModel>> {
    const urlWithParams = this.makeUrl(place, location, nextPageToken);
    const response = await this.httpPostClient.post({
      url: urlWithParams,
      body: { types: types, ordination: ordination },
    });

    throwIfSearchChanged(response.statusCode, response.body);

    switch (response.statusCode) {
      case HttpStatusCode.ok: {
        const result = this.mapPaginatedPlaces(response.body);
        this.trackSearchEvent(place, types, ordination, result.items);
        return result;
      }
      case HttpStatusCode.noContent:
        return { items: [] };
      case HttpStatusCode.forbidden:
        throw new NoAccessError();
      default:
        throw new UnexpectedError();
    }
  }

  private mapPaginatedPlaces(body: unknown): PaginatedResult<SearchPlaceModel> {
    const { places, nextPageToken } = mapNearbyPlacesResponse(body);

    return {
      items: places.map((apiPlace) =>
        mapApiNearbyPlaceToSearchPlaceModel(apiPlace as ApiNearbyPlace),
      ),
      nextPageToken,
    };
  }

  private trackSearchEvent(
    search: string,
    types: FilterParam['types'],
    ordination: FilterParam['ordination'],
    searchResults: SearchPlaceModel[],
  ): void {
    this.analytics.trackEvent('search', {
      search,
      types,
      ordination,
      result:
        searchResults.length > 0
          ? {
              places_title: searchResults.map((place) => place.title),
              place_count: searchResults.length,
            }
          : [],
    });
  }

  private makeUrl(
    place: string,
    location: Location,
    nextPageToken?: string,
  ): string {
    return buildUrlWithQuery(this.url, {
      place,
      latitude: location.lat,
      longitude: location.long,
      nextPageToken,
    });
  }
}
