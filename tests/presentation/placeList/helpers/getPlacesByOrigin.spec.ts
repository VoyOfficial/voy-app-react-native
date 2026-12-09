import { faker } from '@faker-js/faker';
import { PaginatedResult, RecommendationModel } from '~/domain/models';
import { ListRecommendations } from '~/domain/useCases';
import getPlacesByOrigin, {
  RecommendationsMapper,
} from '../../../../src/presentation/placeList/helpers/getPlacesByOrigin';
import placeListFactory from '../../helpers/placeListFactory';
import { ListPlacesSpy } from '../../helpers/listPlacesSpy';
import { Origin } from '../../../../src/presentation/placeList/usePlaceList';

export const recommendationModelFake = (): RecommendationModel => {
  return {
    id: faker.datatype.uuid(),
    location: faker.address.secondaryAddress(),
    imageUrl: faker.image.city(),
    title: faker.name.jobTitle(),
    rating: faker.datatype
      .number({ min: 1, max: 10, precision: 0.1 })
      .toString(),
    myDistanceOfLocal: faker.datatype.number().toString(),
  };
};

class ListRecommendationsFake implements ListRecommendations {
  public nextPageToken?: string;
  constructor(
    readonly recommendations: Array<RecommendationModel> = [
      recommendationModelFake(),
    ],
    readonly pageToken?: string,
  ) {}
  async list(
    _location?: { lat: string; long: string },
    nextPageToken?: string,
  ): Promise<PaginatedResult<RecommendationModel>> {
    this.nextPageToken = nextPageToken;
    return {
      items: this.recommendations,
      nextPageToken: this.pageToken,
    };
  }
}

describe('getListByOrigin', () => {
  test('should get the list through of ListRecommendations when origin to equal Recommendations', async () => {
    const recommendations = [recommendationModelFake()];
    const places = await getPlacesByOrigin(
      Origin.Recommendations,
      new ListRecommendationsFake(recommendations),
      new ListPlacesSpy(),
      { lat: '', long: '' },
    );
    expect(places).toEqual({
      items: recommendations.map((recommendation) => {
        return {
          id: recommendation.id,
          imageUri: recommendation.imageUrl,
          location: recommendation.location,
          myDistanceOfLocal: recommendation.myDistanceOfLocal,
          rating: recommendation.rating,
          title: recommendation.title,
          amountOfReviews: '0',
        };
      }),
    });
  });

  test('should get the list through of ListPlaces when origin to equal Places', async () => {
    const recommendations = [recommendationModelFake()];
    const places = placeListFactory(5);
    const placesByOrigin = await getPlacesByOrigin(
      Origin.Places,
      new ListRecommendationsFake(recommendations),
      new ListPlacesSpy(places),
      { lat: '', long: '' },
    );
    expect(placesByOrigin).toEqual({ items: places });
  });

  test('should get the list empty if origin is undefined', async () => {
    const recommendations = [recommendationModelFake()];
    const places = placeListFactory(5);
    const placesByOrigin = await getPlacesByOrigin(
      undefined as unknown as Origin,
      new ListRecommendationsFake(recommendations),
      new ListPlacesSpy(places),
      { lat: '', long: '' },
    );

    expect(placesByOrigin).toEqual({ items: [] });
  });

  test('should forward nextPageToken to ListPlaces', async () => {
    const places = placeListFactory(2);
    const listPlaces = new ListPlacesSpy(places);
    listPlaces.paginatedResult = {
      items: places,
      nextPageToken: 'places-3',
    };

    const result = await getPlacesByOrigin(
      Origin.Places,
      new ListRecommendationsFake(),
      listPlaces,
      { lat: '1', long: '2' },
      'places-2',
    );

    expect(listPlaces.nextPageToken).toEqual('places-2');
    expect(result).toEqual({
      items: places,
      nextPageToken: 'places-3',
    });
  });

  describe('RecommendationMapper', () => {
    test('should map recommendation list to place list', () => {
      const recommendations = [recommendationModelFake()];
      expect(new RecommendationsMapper(recommendations).toPlaces()).toEqual(
        recommendations.map((recommendation) => {
          return {
            id: recommendation.id,
            imageUri: recommendation.imageUrl,
            location: recommendation.location,
            myDistanceOfLocal: recommendation.myDistanceOfLocal,
            rating: recommendation.rating,
            title: recommendation.title,
            amountOfReviews: '0',
          };
        }),
      );
    });
  });
});
