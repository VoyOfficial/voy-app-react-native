import { waitFor } from '@testing-library/react-native';
import { faker } from '@faker-js/faker';
import { GetPlaceDetails } from '~/domain/useCases';
import { PlaceDetailsModel } from '~/domain/models';
import { renderHookWithQueryClient as renderHook } from '../helpers/queryClientWrapper';
import { usePlaceDetails } from '../../../src/presentation/placeDetails';

jest.useFakeTimers();

export class GetPlaceDetailsSpy implements GetPlaceDetails {
  getCalled = 0;
  placeDetails: PlaceDetailsModel = {
    title: faker.company.name(),
    amountOfReviews: faker.datatype.number().toString(),
    businessHoursSummary: {
      sunday: {
        start: '08:00',
        end: '12:00',
      },
      monday: {
        start: '08:00',
        end: '12:00',
      },
      tuesday: {
        start: '08:00',
        end: '12:00',
      },
      wednesday: {
        start: '08:00',
        end: '12:00',
      },
      thursday: {
        start: '08:00',
        end: '12:00',
      },
      friday: {
        start: '08:00',
        end: '12:00',
      },
      saturday: {
        start: '08:00',
        end: '12:00',
      },
    },
    contact: faker.phone.number(),
    description: faker.lorem.paragraph(),
    distance: faker.datatype.number().toString(),
    fullLocation: faker.address.streetAddress(),
    location: faker.address.cityName(),
    photoOfReviewProfiles: [],
    gallerySummaryImages: [faker.image.imageUrl()],
    rating: faker.datatype.number({ min: 1, max: 5 }).toString(),
  };
  id = '';
  error: { status: boolean; message: string } = { message: '', status: false };
  get = async (id: string): Promise<PlaceDetailsModel> => {
    this.getCalled += 1;
    this.id = id;

    if (this.error.status) {
      throw new Error(this.error.message);
    }
    return this.placeDetails;
  };

  completeGetWithError = (message: string) => {
    this.error = { status: true, message };
  };
}

describe('Presentation: usePlaceDetails', () => {
  test('should update the backgroundImage correctly when call pressSummaryImageFromGallery function', async () => {
    const { result } = makeSut({ id: '' });

    expect(result.current.backgroundImage).toEqual('');

    const image = faker.image.imageUrl();

    await waitFor(() => {
      result.current.pressSummaryImageFromGallery(image, false);
      expect(result.current.backgroundImage).toEqual(image);
    });
  });

  test('should update isOpenImagesGallery to true when call pressSummaryImageFromGallery with showInGallery true', async () => {
    const { result } = makeSut({ id: '' });

    expect(result.current.isOpenImagesGallery).toEqual(false);

    const image = faker.image.imageUrl();

    const showInGallery = true;

    await waitFor(() => {
      result.current.pressSummaryImageFromGallery(image, showInGallery);
      expect(result.current.isOpenImagesGallery).toEqual(true);
    });
  });

  test('should update isOpenImagesGallery to false when call closeImagesGallery', async () => {
    const { result } = makeSut({ id: '' });

    const image = faker.image.imageUrl();

    const showInGallery = true;

    await waitFor(() => {
      result.current.pressSummaryImageFromGallery(image, showInGallery);
      expect(result.current.isOpenImagesGallery).toEqual(true);
    });

    await waitFor(() => {
      result.current.closeImagesGallery();
      expect(result.current.isOpenImagesGallery).toEqual(false);
    });
  });

  test('should update backgroundImage when initialize', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    const { result } = makeSut({
      id: '',
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(result.current.backgroundImage).toEqual(
        getPlaceDetails.placeDetails.gallerySummaryImages[0],
      );
    });
  });

  test('should call get of GetPlaceDetails correctly when initialize', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    const id = '';

    makeSut({
      id,
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(getPlaceDetails.id).toEqual(id);
    });
  });

  test('should get place details with success when initialize', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    const id = '';

    const { result } = makeSut({
      id,
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(result.current.amountOfReviews).toEqual(
        getPlaceDetails.placeDetails.amountOfReviews + ' avaliações',
      );
      expect(result.current.title).toEqual(getPlaceDetails.placeDetails.title);
      expect(result.current.contact).toEqual(
        getPlaceDetails.placeDetails.contact,
      );
      expect(result.current.description).toEqual(
        getPlaceDetails.placeDetails.description,
      );
      expect(result.current.fullLocation).toEqual(
        getPlaceDetails.placeDetails.fullLocation,
      );
      expect(result.current.myDistanceOfLocal).toEqual(
        'a ' + getPlaceDetails.placeDetails.distance + 'm',
      );
      expect(result.current.location).toEqual(
        getPlaceDetails.placeDetails.location,
      );
      expect(result.current.rating).toEqual(
        getPlaceDetails.placeDetails.rating + '/5',
      );
      expect(result.current.photoOfReviewProfiles).toEqual(
        getPlaceDetails.placeDetails.photoOfReviewProfiles,
      );
      expect(result.current.gallerySummaryImages).toEqual(
        getPlaceDetails.placeDetails.gallerySummaryImages,
      );
      expect(result.current.businessHoursSummary).toEqual(
        'Diariamente - Acesso livre (24 horas)',
      );
    });
  });

  test('should fallback to initial place distance when api distance is empty', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    getPlaceDetails.placeDetails.distance = '';
    getPlaceDetails.placeDetails.photoOfReviewProfiles = [
      'https://example.com/a.jpg',
      'https://example.com/b.jpg',
      'https://example.com/c.jpg',
    ];

    const { result } = makeSut({
      id: '',
      getPlaceDetails,
      initialPlace: {
        location: 'Gramado - RS',
        myDistanceOfLocal: '798',
      },
    });

    await waitFor(() => {
      expect(result.current.myDistanceOfLocal).toEqual('a 798m');
      expect(result.current.photoOfReviewProfiles).toEqual([
        'https://example.com/a.jpg',
        'https://example.com/b.jpg',
        'https://example.com/c.jpg',
      ]);
    });
  });

  test('should fallback to initial short location when api location is empty', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    getPlaceDetails.placeDetails.location = '';

    const { result } = makeSut({
      id: '',
      getPlaceDetails,
      initialPlace: {
        location: 'Gramado - RS',
        myDistanceOfLocal: '798',
      },
    });

    await waitFor(() => {
      expect(result.current.location).toEqual('Gramado - RS');
    });
  });

  test('should format numeric distance with meters and preserve unitized values', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    getPlaceDetails.placeDetails.distance = '12km';

    const { result } = makeSut({
      id: '',
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(result.current.myDistanceOfLocal).toEqual('a 12km');
    });
  });

  test('should preserve a distance that is already written as a label', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    getPlaceDetails.placeDetails.distance = 'a 4km';

    const { result } = makeSut({
      id: '',
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(result.current.myDistanceOfLocal).toEqual('a 4km');
    });
  });

  test('should keep distance empty when api and initial place have no distance', async () => {
    const getPlaceDetails = new GetPlaceDetailsSpy();
    getPlaceDetails.placeDetails.distance = '';

    const { result } = makeSut({
      id: '',
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(result.current.myDistanceOfLocal).toEqual('');
    });
  });

  test('should get empty place details when GetPlaceDetails get returns error', async () => {
    const id = '';
    const getPlaceDetails = new GetPlaceDetailsSpy();
    getPlaceDetails.completeGetWithError('ocorreu um erro');

    const { result } = makeSut({
      id,
      getPlaceDetails,
    });

    await waitFor(() => {
      expect(result.current.amountOfReviews).toEqual('');
      expect(result.current.title).toEqual('');
      expect(result.current.contact).toEqual('');
      expect(result.current.description).toEqual('');
      expect(result.current.fullLocation).toEqual('');
      expect(result.current.myDistanceOfLocal).toEqual('');
      expect(result.current.location).toEqual('');
      expect(result.current.rating).toEqual('');
      expect(result.current.photoOfReviewProfiles).toEqual([]);
      expect(result.current.businessHoursSummary).toEqual('');
    });
  });

  describe('error', () => {
    test('should the error returning true when placeDetails are empty', async () => {
      const getPlaceDetails = new GetPlaceDetailsSpy();
      getPlaceDetails.completeGetWithError('Oops. Houve um erro');
      const { result } = makeSut({ id: '', getPlaceDetails });

      await waitFor(() => {
        expect(result.current.finding).toEqual(false);
      });

      await waitFor(() => {
        expect(result.current.error).toEqual(true);
      });
    });

    test('should call the get from getPlaceDetails when calling the tryGetPlaceDetailsAgain function', async () => {
      const getPlaceDetails = new GetPlaceDetailsSpy();
      getPlaceDetails.completeGetWithError('Oops. Houve um erro');
      const { result } = makeSut({ id: '', getPlaceDetails });

      await waitFor(() => {
        expect(result.current.finding).toEqual(false);
      });

      await result.current.tryGetPlaceDetailsAgain();

      expect(getPlaceDetails.getCalled).toEqual(2);
    });

    test('should the error returning false when place details are empty and finding is true', async () => {
      const getPlaceDetails = new GetPlaceDetailsSpy();
      getPlaceDetails.completeGetWithError('Oops. Houve um erro');
      const { result } = makeSut({
        id: '',
        getPlaceDetails,
      });

      await waitFor(() => {
        expect(result.current.finding).toEqual(true);
        expect(result.current.error).toEqual(false);
      });

      await waitFor(() => {
        expect(result.current.finding).toEqual(false);
      });
    });
  });

  describe('loading', () => {
    test('should the finding returning true correctly when it is finding the place details', async () => {
      const { result } = makeSut({ id: '' });

      await waitFor(() => {
        expect(result.current.finding).toEqual(true);
      });

      jest.advanceTimersByTime(1200);

      await waitFor(() => {
        expect(result.current.finding).toEqual(false);
      });
    });

    test('should keep the loaded place on screen while retrying', async () => {
      const { result } = makeSut({ id: '' });

      await waitFor(() => {
        expect(result.current.finding).toBe(false);
        expect(result.current.title).not.toEqual('');
      });

      const title = result.current.title;
      const pending = result.current.tryGetPlaceDetailsAgain();
      expect(result.current.finding).toBe(false);
      expect(result.current.title).toEqual(title);
      await pending;
    });

    test('should keep the cached place when a refetch fails', async () => {
      const getPlaceDetails = new GetPlaceDetailsSpy();
      const { result } = makeSut({ id: 'place-1', getPlaceDetails });

      await waitFor(() => {
        expect(result.current.finding).toBe(false);
        expect(result.current.title).toEqual(
          getPlaceDetails.placeDetails.title,
        );
      });

      getPlaceDetails.completeGetWithError('refetch failed');
      await result.current.tryGetPlaceDetailsAgain();

      expect(result.current.finding).toBe(false);
      expect(result.current.error).toBe(false);
      expect(result.current.title).toEqual(getPlaceDetails.placeDetails.title);
    });
  });
});

type SutProps = {
  id: string;
  getPlaceDetails?: GetPlaceDetails;
  initialPlace?: {
    location?: string;
    myDistanceOfLocal?: string;
  };
};

const makeSut = ({
  id,
  getPlaceDetails = new GetPlaceDetailsSpy(),
  initialPlace,
}: SutProps) => {
  return renderHook(() =>
    usePlaceDetails({
      getPlaceDetails,
      id,
      initialPlace,
    }),
  );
};
