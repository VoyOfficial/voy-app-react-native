import { GetPlaceDetails } from '~/domain/useCases';
import { PlaceDetailsModel } from '~/domain/models';
import { AnalyticsTracker } from '~/domain/analytics';
import { HttpGetClient, HttpStatusCode } from '../http';
import {
  formatBase64Image,
  formatShortLocation,
  mapReviewProfilePhotos,
} from '../helpers';
import {
  NotHaveAccessToPlaceDetailsError,
  PlaceDetailsNotFoundError,
  UnexpectedError,
} from '../errors';

export default class RemoteGetPlaceDetails implements GetPlaceDetails {
  constructor(
    private readonly url: string,
    private readonly httpGetClient: HttpGetClient,
    private readonly analytics: AnalyticsTracker,
  ) {}
  get = async (id: string): Promise<PlaceDetailsModel> => {
    const { statusCode, body } = await this.httpGetClient.get({
      url: `${this.url}/${id}`,
    });

    switch (statusCode) {
      case HttpStatusCode.ok:
        const placeDetails = this.mapToPlaceDetailsModel(body);
        this.trackPlaceDetailsEvent(placeDetails);
        return placeDetails;
      case HttpStatusCode.notFound:
        throw new PlaceDetailsNotFoundError();
      case HttpStatusCode.forbidden:
        throw new NotHaveAccessToPlaceDetailsError();
      default:
        throw new UnexpectedError();
    }
  };

  private mapToPlaceDetailsModel(data: any): PlaceDetailsModel {
    const photos =
      data.photos?.map((photo: any) =>
        formatBase64Image(photo.imageBase64 || ''),
      ) ||
      data.gallerySummaryImages ||
      [];

    const fullLocation = data.fullLocation || data.address || '';
    const locationSource = data.location || data.address || fullLocation;
    const distance =
      data.distance?.toString?.() ||
      data.distanceFromUserLocation?.toString?.() ||
      '';

    return {
      title: data.name || data.title || '',
      description: data.about || data.description || '',
      location: formatShortLocation(
        locationSource,
        data.city,
        data.state || data.region,
      ),
      fullLocation,
      distance,
      amountOfReviews:
        data.userRatingsTotal?.toString() ||
        data.amountOfReviews?.toString() ||
        '0',
      rating: data.rating?.toString() || '0',
      businessHoursSummary:
        data.businessHours || data.businessHoursSummary || [],
      contact: data.contact || '',
      photoOfReviewProfiles: mapReviewProfilePhotos(data),
      gallerySummaryImages: photos,
    };
  }

  private trackPlaceDetailsEvent(placeDetails: PlaceDetailsModel): void {
    this.analytics.trackEvent('place_details', {
      place_title: placeDetails.title,
      place_location: placeDetails.fullLocation,
      place_rating: placeDetails.rating,
      place_distance: placeDetails.distance,
      place_amount_of_reviews: placeDetails.amountOfReviews,
    });
  }
}
