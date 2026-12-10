import { PaginatedResult, PlaceModel } from '~/domain/models';
import { Location } from '~/domain/params';
import { ListPlaces } from '~/domain/useCases';
import { AnalyticsTracker } from '~/domain/analytics';
import { NoPermissionError, UnexpectedError } from '../errors';
import {
  ApiNearbyPlace,
  buildUrlWithQuery,
  mapApiNearbyPlaceToPlaceModel,
  mapNearbyPlacesResponse,
  throwIfSearchChanged,
} from '../helpers';
import { HttpGetClient, HttpStatusCode } from '../http';

export default class RemoteListPlaces implements ListPlaces {
  constructor(
    private readonly url: string,
    private readonly httpGetClient: HttpGetClient,
    private readonly analytics: AnalyticsTracker,
  ) {}

  list = async (
    location: Location,
    nextPageToken?: string,
  ): Promise<PaginatedResult<PlaceModel>> => {
    const httpResponse = await this.httpGetClient.get({
      url: buildUrlWithQuery(this.url, {
        longitude: location.long,
        latitude: location.lat,
        nextPageToken,
      }),
    });

    throwIfSearchChanged(httpResponse.statusCode, httpResponse.body);

    switch (httpResponse.statusCode) {
      case HttpStatusCode.ok: {
        const { places: placesArray, nextPageToken: responseToken } =
          mapNearbyPlacesResponse(httpResponse.body);

        const items: Array<PlaceModel> = placesArray.map((apiPlace) =>
          mapApiNearbyPlaceToPlaceModel(apiPlace as ApiNearbyPlace),
        );

        if (items.length > 0 && !nextPageToken) {
          await this.trackEvent('list_places', {
            long: location.long,
            lat: location.lat,
            places_title: items.map((place: PlaceModel) => place.title) || '',
            place_count: items.length,
          });
        }
        return { items, nextPageToken: responseToken };
      }
      case HttpStatusCode.noContent:
        return { items: [] };
      case HttpStatusCode.forbidden:
        throw new NoPermissionError();
      default:
        throw new UnexpectedError();
    }
  };

  trackEvent = async (event: string, params?: Record<string, any>) => {
    await this.analytics.trackEvent(event, params);
  };
}
