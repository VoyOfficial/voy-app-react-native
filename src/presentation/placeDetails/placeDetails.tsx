import React from 'react';
import { Error } from '../components';
import Loading from '../components/loading';
import { GallerySummaryImages, MoreDetails, Reviews } from './components';
import {
  BackgroundImage,
  BlurOfGallerySummaryImages,
  ContentContainer,
  Description,
  DistanceDetailsContainer,
  DistanceOfLocal,
  DistanceOfLocalContainer,
  GallerySummaryBackdrop,
  GallerySummaryImagesWrapper,
  ImagesWrapper,
  Location,
  LocationContainer,
  LocationIcon,
  ScreenContainer,
  ScrollContainer,
  Title,
  WalkingIcon,
} from './styles';
import ImagesGallery from './components/imagesGallery';

export const gallerySummaryImagesToImagesGallery = (
  images: Array<string>,
): Array<{ id: number; url: string }> => {
  return images.map((image, index) => ({ id: index, url: image }));
};

export type PlaceDetailsViewModel = {
  title: string;
  description: string;
  location: string;
  myDistanceOfLocal: string;
  amountOfReviews: string;
  rating: string;
  businessHoursSummary: string;
  fullLocation: string;
  contact: string;
  photoOfReviewProfiles: Array<string>;
  backgroundImage: string;
  gallerySummaryImages: Array<string>;
  isOpenImagesGallery: boolean;
  error: boolean;
  finding: boolean;
  pressSummaryImageFromGallery: (image: string, showInGallery: boolean) => void;
  closeImagesGallery: () => void;
  tryGetPlaceDetailsAgain: () => Promise<void>;
};

const PlaceDetails = ({
  title,
  description,
  location,
  myDistanceOfLocal,
  amountOfReviews,
  rating,
  businessHoursSummary,
  fullLocation,
  contact,
  photoOfReviewProfiles,
  backgroundImage,
  gallerySummaryImages,
  isOpenImagesGallery,
  error,
  finding,
  pressSummaryImageFromGallery,
  closeImagesGallery,
  tryGetPlaceDetailsAgain,
}: PlaceDetailsViewModel) => {
  return (
    <ScreenContainer testID="place_details_container_id">
      {finding && <Loading />}
      {error && (
        <Error
          content={{
            title: 'Aaaah não',
            message: 'Parece que tivemos um imprevito.',
          }}
          tryAgain={tryGetPlaceDetailsAgain}
        />
      )}

      {!error && !finding && (
        <ScrollContainer testID="place_details_scroll_id">
          <ImagesGallery
            images={gallerySummaryImagesToImagesGallery(gallerySummaryImages)}
            isOpen={isOpenImagesGallery}
            close={closeImagesGallery}
          />
          <ImagesWrapper>
            <BackgroundImage
              testID="background_image_id"
              accessibilityLabel={title}
              source={{ uri: backgroundImage }}
              resizeMode="cover"
            />
            <GallerySummaryImagesWrapper testID="gallery_summary_wrapper_id">
              <GallerySummaryBackdrop>
                <BlurOfGallerySummaryImages />
              </GallerySummaryBackdrop>
              <GallerySummaryImages
                images={gallerySummaryImages}
                press={pressSummaryImageFromGallery}
              />
            </GallerySummaryImagesWrapper>
          </ImagesWrapper>
          <ContentContainer>
            <Title testID="title_id">{title}</Title>
            <Description testID="description_id">{description}</Description>
            <DistanceDetailsContainer>
              <LocationContainer
                testID="location_chip_id"
                accessibilityRole="text"
                accessibilityLabel={`Localização ${location}`}
              >
                <LocationIcon testID="location_icon_id" />
                <Location numberOfLines={1} testID="location_id">
                  {location}
                </Location>
              </LocationContainer>
              <DistanceOfLocalContainer
                testID="distance_chip_id"
                accessibilityRole="text"
                accessibilityLabel={`Distância ${myDistanceOfLocal}`}
              >
                <WalkingIcon testID="walking_icon_id" />
                <DistanceOfLocal
                  numberOfLines={1}
                  testID="distance_of_local_id"
                >
                  {myDistanceOfLocal}
                </DistanceOfLocal>
              </DistanceOfLocalContainer>
            </DistanceDetailsContainer>
            <Reviews
              amountOfReviews={amountOfReviews}
              rating={rating}
              photoOfReviewProfiles={photoOfReviewProfiles}
            />
            <MoreDetails
              businessHoursSummary={businessHoursSummary}
              contact={contact}
              fullLocation={fullLocation}
            />
          </ContentContainer>
        </ScrollContainer>
      )}
    </ScreenContainer>
  );
};

export default PlaceDetails;
