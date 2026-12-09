import React from 'react';
import { GetByQuery } from '@testing-library/react-native/build/queries/makeQueries';
import {
  TextMatch,
  TextMatchOptions,
} from '@testing-library/react-native/build/matches';
import { fireEvent } from '@testing-library/react-native';
import CardList from '../../../../src/presentation/components/cardList';
import placeListFactory from '../../../presentation/helpers/placeListFactory';
import { makeTitle } from '../../../presentation/helpers/testFactories';
import { renderWithTheme } from '../../helpers/renderWithTheme';

describe('Components: CardList', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test('should show title of CardList with success', () => {
    const title = makeTitle();
    const {
      sut: { getByTestId },
    } = makeSut(title);

    expect(getByTestId('title_id').props.children).toEqual(title);
  });

  test('should show button "Ver todos" correctly', () => {
    const {
      sut: { getByTestId },
    } = makeSut();

    expect(getByTestId('see_all_id').props.children).toEqual('Ver todos');
  });

  test('should press button "Ver todos" with success', () => {
    const seeAllBy = 'Discover';
    const {
      sut: { getByTestId },
      seeAllSpy,
    } = makeSut('', true, seeAllBy);

    fireEvent.press(getByTestId('see_all_button_id'));

    expect(seeAllSpy).toHaveBeenCalledTimes(1);
    expect(seeAllSpy).toHaveBeenCalledWith(seeAllBy);
  });

  test('should call favorite function when press the save button', () => {
    const {
      sut: { getByTestId },
      favoriteSpy,
    } = makeSut();

    fireEvent.press(getByTestId('save_button_1_id'));

    expect(favoriteSpy).toHaveBeenCalledTimes(1);
  });

  test('should show card list successfully', () => {
    const {
      sut: { getByTestId },
      placeList,
    } = makeSut();

    placeList.forEach((place, index) => {
      const {
        imageOfPlace,
        title,
        location,
        distanceOfLocal,
        amountOfReviews,
      } = getPlaceDetails(index, getByTestId);

      expect(imageOfPlace).toEqual({
        uri: place.imageUri,
      });
      expect(title).toEqual(place.title);
      expect(location).toEqual(place.location);
      expect(distanceOfLocal).toEqual(place.myDistanceOfLocal);
      expect(amountOfReviews).toEqual(` (${place.amountOfReviews})`);
    });
  });

  test('should call showMoreDetails function when press the ListCard specific component', () => {
    const {
      sut: { getByTestId },
      showMoreDetailsSpy,
      placeList,
    } = makeSut();

    fireEvent.press(getByTestId('list_card_1_id'));

    expect(showMoreDetailsSpy).toHaveBeenCalledTimes(1);
    expect(showMoreDetailsSpy).toHaveBeenCalledWith(placeList[1]);
  });

  test('should not show see all button when showSeeAllButton is false', () => {
    const showSeeAllButton = false;
    const {
      sut: { queryByTestId },
    } = makeSut('', showSeeAllButton);

    expect(queryByTestId('see_all_button_id')).not.toBeTruthy();
  });

  test('should request next page when scrolling near the end', () => {
    const onEndReached = jest.fn();
    const {
      sut: { getByTestId },
    } = makeSut('', true, '', {
      hasNextPage: true,
      onEndReached,
    });

    fireEvent.scroll(getByTestId('place_list_id'), {
      nativeEvent: {
        contentOffset: { y: 500, x: 0 },
        contentSize: { height: 600, width: 400 },
        layoutMeasurement: { height: 400, width: 400 },
      },
    });

    expect(onEndReached).toHaveBeenCalled();
  });

  test('should not request next page on scroll when hasNextPage is false', () => {
    const onEndReached = jest.fn();
    const {
      sut: { getByTestId },
    } = makeSut('', true, '', {
      hasNextPage: false,
      onEndReached,
    });

    fireEvent.scroll(getByTestId('place_list_id'), {
      nativeEvent: {
        contentOffset: { y: 500, x: 0 },
        contentSize: { height: 600, width: 400 },
        layoutMeasurement: { height: 400, width: 400 },
      },
    });

    expect(onEndReached).not.toHaveBeenCalled();
  });

  test('should auto-fetch when content is shorter than the viewport', () => {
    const onEndReached = jest.fn();
    const {
      sut: { getByTestId },
    } = makeSut('', true, '', {
      hasNextPage: true,
      onEndReached,
      placeCount: 5,
    });

    const list = getByTestId('place_list_id');
    // Content-size can arrive before layout in RN; either order must fetch once.
    fireEvent(list, 'contentSizeChange', 400, 300);
    fireEvent(list, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } },
    });

    expect(onEndReached).toHaveBeenCalled();
  });

  test('should auto-fetch when layout arrives before content size', () => {
    const onEndReached = jest.fn();
    const {
      sut: { getByTestId },
    } = makeSut('', true, '', {
      hasNextPage: true,
      onEndReached,
      placeCount: 5,
    });

    const list = getByTestId('place_list_id');
    fireEvent(list, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 800 } },
    });
    fireEvent(list, 'contentSizeChange', 400, 300);

    expect(onEndReached).toHaveBeenCalled();
  });

  test('should not auto-fetch when content already fills the viewport', () => {
    const onEndReached = jest.fn();
    const {
      sut: { getByTestId },
    } = makeSut('', true, '', {
      hasNextPage: true,
      onEndReached,
      placeCount: 5,
    });

    const list = getByTestId('place_list_id');
    fireEvent(list, 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 400 } },
    });
    fireEvent(list, 'contentSizeChange', 400, 900);

    expect(onEndReached).not.toHaveBeenCalled();
  });

  test('should auto-fetch short pages when content size never arrives', () => {
    jest.useFakeTimers();
    const onEndReached = jest.fn();
    makeSut('', true, '', {
      hasNextPage: true,
      onEndReached,
      placeCount: 2,
    });

    expect(onEndReached).toHaveBeenCalledTimes(1);
    jest.advanceTimersByTime(100);
    expect(onEndReached).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  test('should not optimistic-fetch when item count looks full and size is unknown', () => {
    jest.useFakeTimers();
    const onEndReached = jest.fn();
    makeSut('', true, '', {
      hasNextPage: true,
      onEndReached,
      placeCount: 5,
    });

    jest.advanceTimersByTime(100);
    expect(onEndReached).not.toHaveBeenCalled();
    jest.useRealTimers();
  });

  test('should show full-width skeleton footer while loading more', () => {
    const {
      sut: { getByTestId, queryByTestId },
    } = makeSut('', true, '', { loadingMore: true });

    const skeleton = getByTestId('list_loading_more_id');
    expect(skeleton).toBeTruthy();
    expect(skeleton.props.accessibilityRole).toEqual('progressbar');
    expect(queryByTestId('list_loading_more_id')).toBeTruthy();
  });

  test('should hide skeleton footer when not loading more', () => {
    const {
      sut: { queryByTestId },
    } = makeSut('', true, '', { loadingMore: false });

    expect(queryByTestId('list_loading_more_id')).toBeNull();
  });
});

const makeSut = (
  title = '',
  showSeeAllButton = true,
  seeAllBy = '',
  extras: {
    hasNextPage?: boolean;
    onEndReached?: () => void;
    loadingMore?: boolean;
    placeCount?: number;
  } = {},
) => {
  const placeList = placeListFactory(extras.placeCount ?? 5);
  const seeAll = jest.fn();
  const favorite = jest.fn();
  const showMoreDetails = jest.fn();

  const sut = renderWithTheme(
    <CardList
      placeList={placeList}
      title={title}
      seeAll={seeAll}
      favorite={favorite}
      showMoreDetails={showMoreDetails}
      showSeeAllButton={showSeeAllButton}
      seeAllBy={seeAllBy}
      hasNextPage={extras.hasNextPage}
      onEndReached={extras.onEndReached}
      loadingMore={extras.loadingMore}
    />,
  );

  return {
    sut,
    placeList,
    seeAllSpy: seeAll,
    favoriteSpy: favorite,
    showMoreDetailsSpy: showMoreDetails,
  };
};

export const getPlaceDetails = (
  index: number,
  getByTestId: GetByQuery<TextMatch, TextMatchOptions>,
) => {
  const imageOfPlace = getByTestId(`image_of_place_${index}_id`).props.source;
  const title = getByTestId(`title_${index}_id`).props.children;
  const location = getByTestId(`location_${index}_id`).props.children;
  const distanceOfLocal = getByTestId(`distance_of_local_${index}_id`).props
    .children;
  const amountOfReviews = getByTestId(`amount_of_reviews_${index}_id`).props
    .children;

  return {
    imageOfPlace,
    title,
    location,
    distanceOfLocal,
    amountOfReviews,
  };
};
