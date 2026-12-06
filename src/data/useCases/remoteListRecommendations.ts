import { ListRecommendations } from '~/domain/useCases';
import { PaginatedResult, RecommendationModel } from '~/domain/models';
import { Location } from '~/domain/params';
import { AnalyticsTracker } from '~/domain/analytics';
import { HttpGetClient, HttpStatusCode } from '../http';
import {
  ApiNearbyPlace,
  mapApiNearbyPlaceToRecommendationModel,
  mapNearbyPlacesResponse,
} from '../helpers';
import { NoPermissionError, UnexpectedError } from '../errors';

export default class RemoteListRecommendations implements ListRecommendations {
  constructor(
    private readonly url: string,
    private readonly httpGetClient: HttpGetClient,
    private readonly analytics: AnalyticsTracker,
  ) {}

  async list(
    location: Location,
    nextPageToken?: string,
  ): Promise<PaginatedResult<RecommendationModel>> {
    let url =
      this.url + '?latitude=' + location.lat + '&longitude=' + location.long;
    if (nextPageToken) url += '&nextPageToken=' + nextPageToken;

    const { statusCode, body } = await this.httpGetClient.get({
      url: url,
    });

    switch (statusCode) {
      case HttpStatusCode.ok: {
        const { places: recommendationsArray, nextPageToken: responseToken } =
          mapNearbyPlacesResponse(body);

        const items: Array<RecommendationModel> = recommendationsArray.map(
          (apiRec) =>
            mapApiNearbyPlaceToRecommendationModel(apiRec as ApiNearbyPlace),
        );

        if (items.length > 0) {
          await this.analytics.trackEvent('list_recommendations', {
            recommendations_title: items.map((rec) => rec.title),
            recommendation_count: items.length,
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
  }
}
