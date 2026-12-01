import React from 'react';
import CardList from '../components/cardList';
import { PlaceListViewModel } from './usePlaceList';
import { Wrapper } from './styles';

const PlaceList = ({ list, favorite, showMoreDetails }: PlaceListViewModel) => {
  return (
    <Wrapper testID="place_list_screen_id">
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
