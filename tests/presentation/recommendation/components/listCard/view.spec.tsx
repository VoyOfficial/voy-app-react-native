import React from 'react';
import { fireEvent } from '@testing-library/react-native';
import { faker } from '@faker-js/faker';
import { ListCard } from '../../../../../src/presentation/recommendation/components';
import { renderWithTheme } from '../../../helpers/renderWithTheme';

describe('Components: CardList', () => {
  test('should show title with success', () => {
    const title = faker.company.name();
    const { getByTestId } = makeSut({ title });

    expect(getByTestId('title_id').props.children).toEqual(title);
  });

  test('should show location of local correctly', () => {
    const location = faker.address.cityName();
    const { getByTestId } = makeSut({ location });

    expect(getByTestId('location_id').props.children).toEqual(location);
  });

  test('should show the my distance of local correctly', () => {
    const myDistanceOfLocal = faker.address.latitude();
    const { getByTestId } = makeSut({ myDistanceOfLocal });

    expect(getByTestId('distance_of_local_id').props.children).toEqual(
      myDistanceOfLocal,
    );
  });

  test('should show rating correctly', () => {
    const rating = faker.random.numeric();
    const { getByTestId } = makeSut({ rating });
    expect(getByTestId('rating_id').props.children).toEqual(rating);
  });

  test('should show image of local with success', () => {
    const imageUrl = faker.image.imageUrl();
    const { getByTestId } = makeSut({ imageUrl });

    expect(getByTestId('image_of_place_id').props.source).toEqual({
      uri: imageUrl,
    });
  });

  test('should show location icon with success', () => {
    const imageUrl = faker.image.imageUrl();
    const { getByTestId } = makeSut({ imageUrl });

    expect(getByTestId('location_icon_id')).toBeTruthy();
  });

  test('should show walking icon with success', () => {
    const imageUrl = faker.image.imageUrl();
    const { getByTestId } = makeSut({ imageUrl });

    expect(getByTestId('walking_icon_id')).toBeTruthy();
  });

  test('should show star icon with success', () => {
    const imageUrl = faker.image.imageUrl();
    const { getByTestId } = makeSut({ imageUrl });

    expect(getByTestId('star_icon_id')).toBeTruthy();
  });

  test('should not show save button', () => {
    const { queryByTestId } = makeSut({});

    expect(queryByTestId('save_location_1_id')).toBeNull();
    expect(queryByTestId('save_icon_id')).toBeNull();
  });

  test('should call showMoreDetails function when press the component', async () => {
    const showMoreDetails = jest.fn();
    const { getByTestId } = makeSut({
      showMoreDetails,
    });

    const component = getByTestId('list_card_1_id');

    fireEvent.press(component);

    expect(showMoreDetails).toHaveBeenCalledTimes(1);
  });
});

const makeSut = ({
  title = '',
  location = '',
  myDistanceOfLocal = '',
  rating = '',
  imageUrl = '',
  showMoreDetails = () => {},
}) => {
  return renderWithTheme(
    <ListCard
      id="rec-0"
      imageUrl={imageUrl}
      title={title}
      location={location}
      myDistanceOfLocal={myDistanceOfLocal}
      rating={rating}
      showMoreDetails={showMoreDetails}
      index={1}
    />,
  );
};
