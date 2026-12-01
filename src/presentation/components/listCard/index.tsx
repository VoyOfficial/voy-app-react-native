import React from 'react';
import { useTheme } from 'styled-components/native';
import Icon from '../../assets/fonts/Voy';
import { Place } from '../cardList';
import {
  AmountOfReviews,
  Container,
  ContentWrapper,
  DistanceOfLocal,
  FavoriteButton,
  FavoriteWrapper,
  IconWrapper,
  ImagePlace,
  LineWrapper,
  Location,
  PlaceButtonWithContent,
  Rating,
  Title,
} from './styles';

type Props = {
  id: string;
  index: number;
  imageUri: string;
  title: string;
  location: string;
  myDistanceOfLocal: string;
  amountOfReviews: string;
  rating: string;
  favorite: () => void;
  showMoreDetails: (place: Place) => void;
};

const ListCard = ({
  id,
  index,
  imageUri,
  title,
  location,
  myDistanceOfLocal,
  amountOfReviews,
  rating,
  favorite,
  showMoreDetails,
}: Props) => {
  const theme = useTheme();
  const positiveIconColor = theme.colors.themeColors.icon.positive;

  return (
    <Container>
      <PlaceButtonWithContent
        testID={`list_card_${index}_id`}
        accessibilityRole="button"
        accessibilityLabel={title}
        onPress={() =>
          showMoreDetails({
            id,
            title,
            amountOfReviews,
            imageUri,
            location,
            myDistanceOfLocal,
            rating,
          })
        }
      >
        <ImagePlace
          testID={`image_of_place_${index}_id`}
          source={{ uri: imageUri }}
        />
        <ContentWrapper>
          <Title numberOfLines={1} testID={`title_${index}_id`}>
            {title}
          </Title>
          <LineWrapper>
            <IconWrapper>
              <Icon
                testID="location_icon_id"
                name="location"
                color={positiveIconColor}
              />
            </IconWrapper>
            <Location numberOfLines={1} testID={`location_${index}_id`}>
              {location}
            </Location>
          </LineWrapper>
          <LineWrapper>
            <IconWrapper>
              <Icon
                testID="walking_icon_id"
                name="walking"
                color={positiveIconColor}
              />
            </IconWrapper>
            <DistanceOfLocal testID={`distance_of_local_${index}_id`}>
              {myDistanceOfLocal}
            </DistanceOfLocal>
          </LineWrapper>
          <LineWrapper>
            <IconWrapper>
              <Icon
                color={theme.colors.themeColors.icon.star}
                testID="star_icon_id"
                name="star"
              />
            </IconWrapper>
            <Rating testID={`rating_${index}_id`}>{rating}</Rating>
            <AmountOfReviews testID={`amount_of_reviews_${index}_id`}>
              {` (${amountOfReviews})`}
            </AmountOfReviews>
          </LineWrapper>
        </ContentWrapper>
      </PlaceButtonWithContent>
      <FavoriteWrapper>
        <FavoriteButton
          testID={`save_button_${index}_id`}
          accessibilityRole="button"
          accessibilityLabel={`Salvar ${title}`}
          onPress={favorite}
        >
          <Icon
            name="save"
            testID="save_icon_id"
            size={19}
            color={theme.colors.themeColors.icon.muted}
          />
        </FavoriteButton>
      </FavoriteWrapper>
    </Container>
  );
};

export default ListCard;
