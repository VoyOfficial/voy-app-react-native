import React from 'react';
import { useHeaderHeight } from '@react-navigation/elements';
import CardList from '../components/cardList';
import { PlaceListViewModel } from './usePlaceList';
import { Wrapper } from './styles';

const PlaceList = ({ list, favorite, showMoreDetails }: PlaceListViewModel) => {
  const headerHeight = useHeaderHeight();

  return (
    <Wrapper testID="place_list_screen_id" paddingTop={headerHeight}>
      <CardList
        title={''}
        showSeeAllButton={false}
        seeAll={() => {}}
        placeList={list}
        favorite={favorite}
        showMoreDetails={showMoreDetails}
        seeAllBy=""
      />
    </Wrapper>
  );
};

export default PlaceList;
