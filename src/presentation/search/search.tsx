import React from 'react';
import CardList, { Place } from '../components/cardList';
import {
  BackButton,
  BackIcon,
  CardListWrapper,
  Container,
  FilterButton,
  FilterButtonWrapper,
  FilterIcon,
  FilterModalWrapper,
  HeaderWrapper,
  SearchIcon,
  SearchIconWrapper,
  SearchInput,
  SearchInputWrapper,
} from './styles';
import FilterModalFactory from './modal';

export type SearchViewModel = {
  searchValue: string;
  placeList: Array<Place>;
  changeSearch: (value: string) => void;
  searchTo: (value: string) => Promise<void>;
  filter: () => void;
  showFilterOptions: boolean;
  showMoreDetails: (place: Place) => void;
  goBack: () => void;
  loadMore: () => Promise<void>;
  loadingMore: boolean;
  hasNextPage: boolean;
};

const CardListFactory = ({
  placeList,
  showMoreDetails,
  loadMore,
  loadingMore,
  hasNextPage,
}: {
  placeList: Array<Place>;
  showMoreDetails: (place: Place) => void;
  loadMore: () => Promise<void>;
  loadingMore: boolean;
  hasNextPage: boolean;
}) => (
  <CardList
    title={''}
    seeAllBy={''}
    seeAll={() => {}}
    placeList={placeList}
    favorite={() => {}}
    showSeeAllButton={false}
    showMoreDetails={showMoreDetails}
    onEndReached={loadMore}
    loadingMore={loadingMore}
    hasNextPage={hasNextPage}
    fillViewport
  />
);

const Search = ({
  searchValue,
  showFilterOptions,
  placeList,
  changeSearch,
  searchTo,
  filter,
  showMoreDetails,
  goBack,
  loadMore,
  loadingMore,
  hasNextPage,
}: SearchViewModel) => {
  return (
    <Container testID="search_container_id">
      <HeaderWrapper testID="search_header_id">
        <BackButton
          testID="back_button_id"
          accessibilityRole="button"
          accessibilityLabel="Voltar"
          onPress={goBack}
        >
          <BackIcon testID="back_icon_id" name="arrow_left" />
        </BackButton>
        <SearchInputWrapper>
          <SearchInput
            testID="search_input_id"
            accessibilityLabel="Pesquisar lugares"
            placeholder="Pesquisar lugares..."
            value={searchValue}
            onChangeText={changeSearch}
            onSubmitEditing={() => searchTo(searchValue)}
          />
          <SearchIconWrapper>
            <SearchIcon testID="search_id" name="search" />
          </SearchIconWrapper>
        </SearchInputWrapper>
        <FilterButtonWrapper>
          <FilterButton
            testID="filter_button_id"
            accessibilityRole="button"
            accessibilityLabel="Abrir filtros"
            onPress={filter}
          >
            <FilterIcon testID="filter_id" name="filter" />
          </FilterButton>
        </FilterButtonWrapper>
      </HeaderWrapper>
      {searchValue !== '' && (
        <CardListWrapper>
          <CardListFactory
            placeList={placeList}
            showMoreDetails={showMoreDetails}
            loadMore={loadMore}
            loadingMore={loadingMore}
            hasNextPage={hasNextPage}
          />
        </CardListWrapper>
      )}
      {showFilterOptions && (
        <FilterModalWrapper testID="filter_panel_id">
          <FilterModalFactory />
        </FilterModalWrapper>
      )}
    </Container>
  );
};

export default Search;
