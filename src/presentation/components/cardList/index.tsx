import React, { useCallback, useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
} from 'react-native';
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

/** Distance from the end (px) that should trigger the next page. */
const END_REACHED_PADDING = 160;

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
  const listHeightRef = useRef(0);
  const contentHeightRef = useRef(0);
  // Prevents short-page auto-fetch from retry-looping when loadMore fails.
  const shortPageFetchRequestedRef = useRef(false);
  // Dedupes sync double-fires (fill-viewport + FlatList onEndReached).
  const requestIssuedRef = useRef(false);
  // Layout callbacks can fire before the render that owns fresh props; keep
  // paging flags in refs so fill-viewport decisions stay current.
  const hasNextPageRef = useRef(hasNextPage);
  const loadingMoreRef = useRef(loadingMore);
  const onEndReachedRef = useRef(onEndReached);

  hasNextPageRef.current = hasNextPage;
  loadingMoreRef.current = loadingMore;
  onEndReachedRef.current = onEndReached;

  useEffect(() => {
    shortPageFetchRequestedRef.current = false;
  }, [placeList.length]);

  useEffect(() => {
    if (!loadingMore) {
      requestIssuedRef.current = false;
    }
  }, [loadingMore]);

  const requestMore = useCallback(() => {
    if (
      !onEndReachedRef.current ||
      !hasNextPageRef.current ||
      loadingMoreRef.current ||
      requestIssuedRef.current
    ) {
      return;
    }
    requestIssuedRef.current = true;
    onEndReachedRef.current();
  }, []);

  const fillViewportIfShort = useCallback(() => {
    const viewport = listHeightRef.current;
    const contentHeight = contentHeightRef.current;
    if (viewport <= 0 || contentHeight <= 0) {
      return;
    }
    if (contentHeight > viewport) {
      shortPageFetchRequestedRef.current = false;
      return;
    }
    if (
      shortPageFetchRequestedRef.current ||
      !hasNextPageRef.current ||
      loadingMoreRef.current
    ) {
      return;
    }
    shortPageFetchRequestedRef.current = true;
    requestMore();
  }, [requestMore]);

  // Re-check after each page append: contentSizeChange may not re-fire when
  // layout already settled, and Maestro cannot scroll a non-scrollable list.
  useEffect(() => {
    fillViewportIfShort();
  }, [placeList.length, hasNextPage, loadingMore, fillViewportIfShort]);

  const onListLayout = (event: LayoutChangeEvent) => {
    listHeightRef.current = event.nativeEvent.layout.height;
    fillViewportIfShort();
  };

  const onContentSizeChange = (_width: number, height: number) => {
    contentHeightRef.current = height;
    fillViewportIfShort();
  };

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
    if (
      layoutMeasurement.height + contentOffset.y >=
      contentSize.height - END_REACHED_PADDING
    ) {
      requestMore();
    }
  };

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
        onLayout={onListLayout}
        onContentSizeChange={onContentSizeChange}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onEndReached={requestMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={
          loadingMore ? (
            <ActivityIndicator
              testID="list_loading_more_id"
              color={theme.colors.themeColors.primary.light}
            />
          ) : null
        }
      />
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
