import { PaginatedResult, RecommendationModel } from '../models';
import { Location } from '../params';

export default interface ListRecommendations {
  list(
    location: Location,
    nextPageToken?: string,
  ): Promise<PaginatedResult<RecommendationModel>>;
}
