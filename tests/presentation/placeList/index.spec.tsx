import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { getPlaceDetails } from '../components/cardList/index.spec';
import placeListFactory from '../helpers/placeListFactory';
import PlaceList from '../../../src/presentation/placeList';
import { renderWithTheme } from '../helpers/renderWithTheme';

describe('Presentation: PlaceList', () => {
  test('should list places correctly', () => {
    const {
      sut: { getByTestId },
      list,
    } = makeSut();

    list.forEach((place, index) => {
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

  test('should not show title', () => {
    const {
      sut: { getByTestId },
    } = makeSut();

    expect(getByTestId('title_id').props.children).toEqual('');
  });

  test('should not show see all button', () => {
    const {
      sut: { queryByTestId },
    } = makeSut();

    expect(queryByTestId('see_all_button_id')).not.toBeTruthy();
  });

  test('should not show save button', () => {
    const {
      sut: { queryByTestId },
    } = makeSut();

    expect(queryByTestId('save_button_1_id')).toBeNull();
    expect(queryByTestId('save_icon_id')).toBeNull();
  });

  test('should call showMoreDetails function correctly when press the show more details button', () => {
    const {
      sut: { getByTestId },
      showMoreDetailsSpy,
      list,
    } = makeSut();

    fireEvent.press(getByTestId('list_card_1_id'));

    expect(showMoreDetailsSpy).toHaveBeenCalledTimes(1);
    expect(showMoreDetailsSpy).toHaveBeenCalledWith(list[1]);
  });
});

const makeSut = () => {
  const showMoreDetailsSpy = jest.fn();

  const list = placeListFactory(5);
  const sut = renderWithTheme(
    <PlaceList
      list={list}
      showMoreDetails={showMoreDetailsSpy}
      loadMore={async () => {}}
      loadingMore={false}
      hasNextPage={false}
    />,
  );

  return { sut, list, showMoreDetailsSpy };
};
