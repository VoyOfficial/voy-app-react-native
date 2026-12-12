import { useCallback, useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { GetPlaceDetails } from '~/domain/useCases';
import { DETAILS_STALE_TIME_MS, placeQueryKeys } from '../cache';
import { PlaceDetailsViewModel } from './placeDetails';

type InitialPlaceDetails = {
  location?: string;
  myDistanceOfLocal?: string;
};

type Props = {
  getPlaceDetails: GetPlaceDetails;
  id: string;
  initialPlace?: InitialPlaceDetails;
};

type PlaceDetails = {
  amountOfReviews: string;
  businessHoursSummary: string;
  contact: string;
  description: string;
  myDistanceOfLocal: string;
  fullLocation: string;
  location: string;
  photoOfReviewProfiles: Array<string>;
  rating: string;
  title: string;
};

const emptyPlaceDetails = {
  amountOfReviews: '',
  businessHoursSummary: '',
  contact: '',
  description: '',
  myDistanceOfLocal: '',
  fullLocation: '',
  location: '',
  photoOfReviewProfiles: [],
  rating: '',
  title: '',
};

const formatDistanceLabel = (distance: string): string => {
  const normalizedDistance = distance.trim();
  if (!normalizedDistance) {
    return '';
  }

  if (/^a\s+/i.test(normalizedDistance)) {
    return normalizedDistance;
  }

  if (/^\d+(\.\d+)?$/.test(normalizedDistance)) {
    return `a ${normalizedDistance}m`;
  }

  return `a ${normalizedDistance}`;
};

const usePlaceDetails = ({
  getPlaceDetails,
  id,
  initialPlace,
}: Props): PlaceDetailsViewModel => {
  const [backgroundImage, setBackgroundImage] = useState('');
  const [isOpenImagesGallery, setIsOpenImagesGallery] = useState(false);

  const detailsQuery = useQuery({
    queryKey: placeQueryKeys.detail(id),
    staleTime: DETAILS_STALE_TIME_MS,
    retry: false,
    queryFn: () => getPlaceDetails.get(id),
  });

  const finding = detailsQuery.isPending && detailsQuery.isFetching;
  const response = detailsQuery.data;

  const placeDetails: PlaceDetails = response
    ? {
        amountOfReviews: response.amountOfReviews + ' avaliações',
        businessHoursSummary: 'Diariamente - Acesso livre (24 horas)',
        contact: response.contact,
        description: response.description,
        myDistanceOfLocal: formatDistanceLabel(
          response.distance || initialPlace?.myDistanceOfLocal || '',
        ),
        fullLocation: response.fullLocation,
        location: response.location || initialPlace?.location || '',
        photoOfReviewProfiles: response.photoOfReviewProfiles,
        rating: response.rating + '/5',
        title: response.title,
      }
    : emptyPlaceDetails;
  const galleryImages = response?.gallerySummaryImages ?? [];

  useEffect(() => {
    if (!response) {
      return;
    }
    setBackgroundImage(
      (current) => current || response.gallerySummaryImages[0] || '',
    );
  }, [response]);

  const pressSummaryImageFromGallery = (
    image: string,
    showInGallery: boolean,
  ) => {
    if (showInGallery) {
      setIsOpenImagesGallery(true);
    }

    if (!showInGallery) {
      setBackgroundImage(image);
    }
  };

  const closeImagesGallery = () => {
    setIsOpenImagesGallery(false);
  };

  const getError = useCallback(() => {
    return detailsQuery.isError && response === undefined && !finding;
  }, [detailsQuery.isError, response, finding]);

  const tryGetPlaceDetailsAgain = async () => {
    await detailsQuery.refetch();
  };

  return {
    amountOfReviews: placeDetails.amountOfReviews,
    backgroundImage,
    businessHoursSummary: placeDetails.businessHoursSummary,
    contact: placeDetails.contact,
    description: placeDetails.description,
    fullLocation: placeDetails.fullLocation,
    gallerySummaryImages: galleryImages,
    location: placeDetails.location,
    myDistanceOfLocal: placeDetails.myDistanceOfLocal,
    photoOfReviewProfiles: placeDetails.photoOfReviewProfiles,
    pressSummaryImageFromGallery,
    closeImagesGallery,
    rating: placeDetails.rating,
    title: placeDetails.title,
    isOpenImagesGallery,
    finding,
    error: getError(),
    tryGetPlaceDetailsAgain,
  };
};

export default usePlaceDetails;
