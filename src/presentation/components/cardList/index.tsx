import React from 'react';
import { ActivityIndicator, Pressable } from 'react-native';
import { useTheme } from 'styled-components/native';
import ListCard from '../listCard';
import {
  Container,
  HeaderWrapper,
  List,
  SeeAll,
  SeeAllButton,
  Title,
} from './styles';

export type Place = {
  id: string;
  imageUri: string;
  title: string;
  location: string;
  myDistanceOfLocal: string;
  amountOfReviews: string;
  rating: string;
};

type Props = {
  title: string;
  seeAllBy: string;
  seeAll: (by: string) => void;
  placeList: Array<Place>;
  favorite: () => void;
  showSeeAllButton: boolean;
  showMoreDetails: (place: Place) => void;
  onEndReached?: () => void;
  loadingMore?: boolean;
  hasNextPage?: boolean;
};

const CardList = ({
  title,
  seeAllBy,
  seeAll,
  placeList,
  favorite,
  showSeeAllButton,
  showMoreDetails,
  onEndReached,
  loadingMore = false,
  hasNextPage = false,
}: Props) => {
  const theme = useTheme();
  const hasHeader = Boolean(title) || showSeeAllButton;

  return (
    <Container testID="card_list_container_id">
      <HeaderWrapper hasHeader={hasHeader}>
        <Title testID="title_id">{title}</Title>
        {showSeeAllButton && (
          <SeeAllButton
            testID="see_all_button_id"
            accessibilityRole="button"
            accessibilityLabel="Ver todos os lugares"
            onPress={() => seeAll(seeAllBy)}
          >
            <SeeAll testID="see_all_id">{'Ver todos'}</SeeAll>
          </SeeAllButton>
        )}
      </HeaderWrapper>
      <List
        testID="place_list_id"
        data={placeList}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) =>
          factoryListCard(index, item, favorite, showMoreDetails)
        }
        onEndReached={onEndReached}
        onEndReachedThreshold={0.4}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              testID="list_loading_more_id"
              color={theme.colors.themeColors.primary.light}
            />
          ) : null
        }
      />
      {/*
        Keep load-more outside FlatList. Maestro accessibility taps on
        ListFooterComponent often do not invoke RN onPress (CI: tap completed,
        but mock never received nextPageToken).
      */}
      {hasNextPage && !loadingMore ? (
        <Pressable
          testID="load_more_button_id"
          accessibilityRole="button"
          accessibilityLabel="Carregar mais"
          onPress={() => onEndReached?.()}
          style={{
            paddingVertical: theme.spacings.padding.md,
            alignItems: 'center',
          }}
        >
          <SeeAll testID="load_more_label_id">Carregar mais</SeeAll>
        </Pressable>
      ) : null}
    </Container>
  );
};

const factoryListCard = (
  index: number,
  place: Place,
  favorite: () => void,
  showMoreDetails: (place: Place) => void,
) => {
  return (
    <ListCard
      index={index}
      id={place.id}
      title={place.title}
      imageUri={place.imageUri}
      location={place.location}
      myDistanceOfLocal={place.myDistanceOfLocal}
      amountOfReviews={place.amountOfReviews}
      rating={place.rating}
      favorite={favorite}
      showMoreDetails={showMoreDetails}
    />
  );
};

export default CardList;
