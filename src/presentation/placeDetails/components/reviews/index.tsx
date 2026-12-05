import React from 'react';
import {
  AmountOfReviews,
  AmountOfReviewsContainer,
  ProfileImage,
  ProfileOfReviewProfilesWrapper,
  Rating,
  RatingContainer,
  ReviewContainer,
  StarIcon,
} from './styles';

const REVIEW_AVATAR_OVERLAP = -10;

export const getStyleOfPhotoOfReviewProfile = (index: number) => {
  if (index === 0) {
    return { zIndex: 1, marginLeft: 0 };
  }

  if (index === 1) {
    return { zIndex: 2, marginLeft: REVIEW_AVATAR_OVERLAP };
  }

  if (index === 2) {
    return { zIndex: 3, marginLeft: REVIEW_AVATAR_OVERLAP };
  }

  return undefined;
};

const Reviews = ({
  amountOfReviews,
  rating,
  photoOfReviewProfiles,
}: {
  amountOfReviews: string;
  rating: string;
  photoOfReviewProfiles: Array<string>;
}) => {
  const visibleReviewProfiles = photoOfReviewProfiles
    .filter(Boolean)
    .slice(0, 3);

  return (
    <ReviewContainer testID="reviews_row_id">
      <AmountOfReviewsContainer>
        {visibleReviewProfiles.length > 0 && (
          <ProfileOfReviewProfilesWrapper testID="review_profiles_wrapper_id">
            {visibleReviewProfiles.map((photo, index) => (
              <ProfileImage
                key={`${photo}-${index}`}
                testID={`photo_of_review_profiles_${index}_id`}
                accessibilityRole="image"
                accessibilityLabel={`Foto de perfil da avaliação ${index + 1}`}
                source={{ uri: photo }}
                style={getStyleOfPhotoOfReviewProfile(index)}
              />
            ))}
          </ProfileOfReviewProfilesWrapper>
        )}
        <AmountOfReviews
          testID="amount_of_reviews_id"
          accessibilityRole="text"
          accessibilityLabel={amountOfReviews}
        >
          {amountOfReviews}
        </AmountOfReviews>
      </AmountOfReviewsContainer>
      <RatingContainer
        accessibilityRole="text"
        accessibilityLabel={`Avaliação ${rating}`}
      >
        <StarIcon testID="star_icon_id" />
        <Rating testID="rating_id">{rating}</Rating>
      </RatingContainer>
    </ReviewContainer>
  );
};

export default Reviews;
