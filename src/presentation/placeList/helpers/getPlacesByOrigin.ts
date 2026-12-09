import { PaginatedResult } from '~/domain/models';
import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { Location } from '~/domain/params';
import { Place } from '../../components/cardList';
import { RecommendationProps } from '../../recommendation/components/listRecommendation';
import { Origin } from '../origin';

export class RecommendationsMapper {
  constructor(private readonly recommendations: RecommendationProps[]) {}

  toPlaces = (): Place[] => {
    return this.recommendations.map((recommendation) => ({
      amountOfReviews: '0',
      imageUri: recommendation.imageUrl,
      location: recommendation.location,
      myDistanceOfLocal: recommendation.myDistanceOfLocal,
      rating: recommendation.rating,
      title: recommendation.title,
      id: recommendation.id,
    }));
  };
}

const getPlacesByOrigin = async (
  by: Origin,
  listRecommendations: ListRecommendations,
  listPlaces: ListPlaces,
  location: Location,
  nextPageToken?: string,
): Promise<PaginatedResult<Place>> => {
  if (by === Origin.Recommendations) {
    const response = await listRecommendations.list(location, nextPageToken);
    return {
      items: new RecommendationsMapper(response.items).toPlaces(),
      nextPageToken: response.nextPageToken,
    };
  }

  if (by === Origin.Places) {
    const response = await listPlaces.list(location, nextPageToken);
    return {
      items: response.items,
      nextPageToken: response.nextPageToken,
    };
  }

  return { items: [] };
};

export default getPlacesByOrigin;
