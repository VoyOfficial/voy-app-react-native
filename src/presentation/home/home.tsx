import React from 'react';
import { useTheme } from 'styled-components/native';
import { ListRecommendation } from '../recommendation/components';
import CardList from '../components/cardList';
import { Origin } from '../placeList/usePlaceList';
import Icon from '../assets/fonts/Voy';
import { Error } from '../components';
import Loading from '../components/loading';
import { HomeViewModel } from './useHome';
import {
  Container,
  DiscoverSection,
  SearchButton,
  SearchHeader,
} from './styles';

const Home = ({
  onSeeAll,
  recommendations,
  favorite,
  placeList,
  showMoreDetails,
  search,
  error,
  finding,
  tryGetListAgain,
}: HomeViewModel) => {
  const theme = useTheme();

  return (
    <Container testID="home_container_id">
      {finding && <Loading />}
      {error && (
        <Error
          tryAgain={tryGetListAgain}
          content={{
            title: 'Aaaah não',
            message: 'Parece que tivemos um imprevito.',
          }}
        />
      )}
      {!error && !finding && (
        <>
          <SearchHeader>
            <SearchButton
              testID="search_button_id"
              accessibilityRole="button"
              accessibilityLabel="Pesquisar lugares"
              onPress={search}
            >
              <Icon
                testID="search_id"
                name="search"
                size={22.5}
                color={theme.colors.themeColors.icon.search}
              />
            </SearchButton>
          </SearchHeader>
          {recommendations.length > 0 && (
            <ListRecommendation
              showMoreDetails={showMoreDetails}
              recommendations={recommendations}
              onSeeAll={onSeeAll}
              seeAllBy={Origin.Recommendations}
              handleSaveLocation={() => {}}
            />
          )}
          {placeList.length > 0 && (
            <DiscoverSection>
              <CardList
                showSeeAllButton
                favorite={favorite}
                placeList={placeList}
                seeAll={onSeeAll}
                title="Descobrir"
                showMoreDetails={showMoreDetails}
                seeAllBy={Origin.Places}
              />
            </DiscoverSection>
          )}
        </>
      )}
    </Container>
  );
};

export default Home;
