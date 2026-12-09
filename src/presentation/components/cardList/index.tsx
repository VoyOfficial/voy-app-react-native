import React, { useCallback, useEffect, useRef } from 'react';
import {
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleProp,
  ViewStyle,
} from 'react-native';
import { SHORT_PAGE_ITEM_THRESHOLD } from '../../helpers/paging';
import ListCard from '../listCard';
import LoadingMoreSkeleton from './loadingMoreSkeleton';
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
  fillViewport?: boolean;
};

const END_REACHED_PADDING = 160;
const SHORT_PAGE_FETCH_DELAY_MS = 100;
const MAX_SHORT_PAGE_ATTEMPTS = 2;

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
  hasNextPage,
  fillViewport = false,
}: Props) => {
  const hasHeader = Boolean(title) || showSeeAllButton;
  const listHeightRef = useRef(0);
  const contentHeightRef = useRef(0);
  const placeListLengthRef = useRef(placeList.length);
  const shortPageFetchRequestedRef = useRef(false);
  const shortPageAttemptsRef = useRef(0);
  const loadingMoreRef = useRef(loadingMore);
  const onEndReachedRef = useRef(onEndReached);
  const hasNextPageRef = useRef(hasNextPage);

  placeListLengthRef.current = placeList.length;
  loadingMoreRef.current = loadingMore;
  onEndReachedRef.current = onEndReached;
  hasNextPageRef.current = hasNextPage;

  useEffect(() => {
    shortPageFetchRequestedRef.current = false;
    shortPageAttemptsRef.current = 0;
  }, [placeList.length]);

  useEffect(() => {
    if (!loadingMore) {
      shortPageFetchRequestedRef.current = false;
    }
  }, [loadingMore]);

  const requestMore = useCallback(() => {
    if (
      !onEndReachedRef.current ||
      loadingMoreRef.current ||
      hasNextPageRef.current === false
    ) {
      return;
    }
    onEndReachedRef.current();
  }, []);

  const shouldFillViewport = useCallback(() => {
    const viewport = listHeightRef.current;
    const contentHeight = contentHeightRef.current;
    if (viewport > 0 && contentHeight > viewport) {
      return false;
    }
    if (viewport > 0 && contentHeight > 0 && contentHeight <= viewport) {
      return true;
    }
    if (contentHeight <= 0) {
      return (
        placeListLengthRef.current > 0 &&
        placeListLengthRef.current <= SHORT_PAGE_ITEM_THRESHOLD
      );
    }
    return false;
  }, []);

  const fillViewportIfShort = useCallback(() => {
    if (!shouldFillViewport()) {
      if (
        listHeightRef.current > 0 &&
        contentHeightRef.current > listHeightRef.current
      ) {
        shortPageFetchRequestedRef.current = false;
        shortPageAttemptsRef.current = 0;
      }
      return;
    }
    if (
      shortPageFetchRequestedRef.current ||
      loadingMoreRef.current ||
      shortPageAttemptsRef.current >= MAX_SHORT_PAGE_ATTEMPTS
    ) {
      return;
    }
    shortPageFetchRequestedRef.current = true;
    shortPageAttemptsRef.current += 1;
    requestMore();
  }, [requestMore, shouldFillViewport]);

  useEffect(() => {
    fillViewportIfShort();
    const timer = setTimeout(fillViewportIfShort, SHORT_PAGE_FETCH_DELAY_MS);
    return () => clearTimeout(timer);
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

  const listStyle: StyleProp<ViewStyle> | undefined = fillViewport
    ? { flex: 1 }
    : undefined;

  return (
    <Container testID="card_list_container_id" fillViewport={fillViewport}>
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
        style={listStyle}
        onLayout={onListLayout}
        onContentSizeChange={onContentSizeChange}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onEndReached={requestMore}
        onEndReachedThreshold={0.3}
        ListFooterComponent={
          loadingMore ? (
            <LoadingMoreSkeleton testID="list_loading_more_id" />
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
