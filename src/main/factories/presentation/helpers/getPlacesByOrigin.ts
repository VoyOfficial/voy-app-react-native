import { ListPlaces, ListRecommendations } from '~/domain/useCases';
import { Location } from '~/domain/params';
import { Origin } from '../../../../presentation/placeList/usePlaceList';
import { Place } from '../../../../presentation/components/cardList';
import { RecommendationProps } from '../../../../presentation/recommendation/components/listRecommendation';

export class RecommendationsMapper {
  constructor(private readonly recommendations: RecommendationProps[]) {}

  toPlaces = (): Place[] => {
    return this.recommendations.map((recommendation) => {
      return {
        amountOfReviews: '',
        imageUri: recommendation.imageUrl,
        location: recommendation.location,
        myDistanceOfLocal: recommendation.myDistanceOfLocal,
        rating: recommendation.rating,
        title: recommendation.title,
        id: recommendation.id,
      };
    }) as Place[];
  };
}

const getPlacesByOrigin = async (
  by: Origin,
  listRecommendations: ListRecommendations,
  listPlaces: ListPlaces,
  location: Location,
): Promise<Place[]> => {
  if (by === Origin.Recommendations) {
    const response = await listRecommendations.list(location);
    return new RecommendationsMapper(response.items).toPlaces();
  }

  if (by === Origin.Places) {
    if (location) {
      const response = await listPlaces.list(location);
      return response.items;
    }
  }

  return [];
};

export default getPlacesByOrigin;
