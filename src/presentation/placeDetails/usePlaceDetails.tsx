import { useCallback, useEffect, useState } from 'react';
import { GetPlaceDetails } from '~/domain/useCases';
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
  const [placeDetails, setPlaceDetails] =
    useState<PlaceDetails>(emptyPlaceDetails);
  const [galleryImages, setGalleryImages] = useState<Array<string>>([]);
  const [finding, setFinding] = useState(true);

  useEffect(() => {
    updatePlaceDetails();
  }, []);

  const updatePlaceDetails = async () => {
    try {
      setFinding(true);
      const response = await getPlaceDetails.get(id);
      const distance =
        response.distance || initialPlace?.myDistanceOfLocal || '';
      const location = response.location || initialPlace?.location || '';

      setPlaceDetails({
        amountOfReviews: response.amountOfReviews + ' avaliações',
        businessHoursSummary: 'Diariamente - Acesso livre (24 horas)',
        contact: response.contact,
        description: response.description,
        myDistanceOfLocal: formatDistanceLabel(distance),
        fullLocation: response.fullLocation,
        location,
        photoOfReviewProfiles: response.photoOfReviewProfiles,
        rating: response.rating + '/5',
        title: response.title,
      });
      setGalleryImages(response.gallerySummaryImages);
      setBackgroundImage(response.gallerySummaryImages[0] || '');
    } catch (error) {
      setPlaceDetails(emptyPlaceDetails);
    } finally {
      setFinding(false);
    }
  };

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

  const placeDetailsAreEmpty = useCallback((): boolean => {
    return !!(placeDetails === emptyPlaceDetails);
  }, [placeDetails]);

  const getError = useCallback(() => {
    const response = !!(placeDetailsAreEmpty() && !finding);
    return response;
  }, [placeDetailsAreEmpty, finding]);

  const tryGetPlaceDetailsAgain = async () => {
    await updatePlaceDetails();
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
