import React from 'react';
import { Provider } from 'mobx-react';
import { Home } from '../../../src/presentation/home';
import PlaceList from '../../../src/presentation/placeList';
import PlaceDetails from '../../../src/presentation/placeDetails/placeDetails';
import { Search } from '../../../src/presentation/search';
import Filter from '../../../src/presentation/search/model/Filter';
import { Error } from '../../../src/presentation/components';
import { darkTheme, lightTheme } from '../../../src/presentation/theme/theme';
import placeListFactory from '../helpers/placeListFactory';
import { recommendationModelFactory } from '../helpers/recommendationModelFactory';
import { renderWithTheme } from '../helpers/renderWithTheme';

const extractStyle = (style: unknown): Record<string, unknown> => {
  if (Array.isArray(style)) {
    return Object.assign({}, ...style.map((item) => extractStyle(item)));
  }
  if (style && typeof style === 'object') {
    return style as Record<string, unknown>;
  }
  return {};
};

describe('Presentation: Light and Dark Theme Compatibility', () => {
  const themeCases = [
    { name: 'light', theme: lightTheme },
    { name: 'dark', theme: darkTheme },
  ];

  test.each(themeCases)(
    'should apply $name theme tokens to Home screen',
    ({ theme }) => {
      const { getByTestId } = renderWithTheme(
        <Home
          recommendations={[recommendationModelFactory()]}
          placeList={placeListFactory(2)}
          onSeeAll={() => {}}
          favorite={() => {}}
          showMoreDetails={() => {}}
          search={() => {}}
          error={false}
          finding={false}
          tryGetListAgain={async () => {}}
        />,
        { theme },
      );

      const containerStyle = extractStyle(
        getByTestId('home_container_id').props.style,
      );
      const searchButtonStyle = extractStyle(
        getByTestId('search_button_id').props.style,
      );

      expect(containerStyle.backgroundColor).toEqual(
        theme.colors.appColors.screenBackground,
      );
      expect(searchButtonStyle.backgroundColor).toEqual(
        theme.colors.appColors.surface,
      );
      expect(searchButtonStyle.borderTopLeftRadius).toEqual(theme.radii.sm);
      expect(getByTestId('search_button_id').props.accessibilityRole).toEqual(
        'button',
      );
    },
  );

  test.each(themeCases)(
    'should apply $name theme tokens to PlaceList screen',
    ({ theme }) => {
      const { getByTestId } = renderWithTheme(
        <PlaceList
          list={placeListFactory(2)}
          favorite={() => {}}
          showMoreDetails={() => {}}
          loadMore={async () => {}}
          loadingMore={false}
          hasNextPage={false}
        />,
        { theme },
      );

      const wrapperStyle = extractStyle(
        getByTestId('place_list_screen_id').props.style,
      );

      expect(wrapperStyle.backgroundColor).toEqual(
        theme.colors.appColors.screenBackground,
      );
      expect(wrapperStyle.paddingHorizontal).toEqual(
        theme.spacings.padding.screen,
      );
    },
  );

  test.each(themeCases)(
    'should apply $name theme tokens, typography, and unclipped gallery shadows to PlaceDetails screen',
    ({ theme }) => {
      const { getByTestId } = renderWithTheme(
        <PlaceDetails
          title="Lago Negro"
          description="Passeio ao ar livre"
          location="Gramado - RS"
          myDistanceOfLocal="a 798m"
          amountOfReviews="14.003 avaliações"
          rating="4.9/5"
          businessHoursSummary="Diariamente"
          fullLocation="R. A. J. Renner"
          contact="(54) 3295-2195"
          photoOfReviewProfiles={['https://example.com/avatar.jpg']}
          backgroundImage="https://example.com/bg.jpg"
          gallerySummaryImages={[
            'https://example.com/1.jpg',
            'https://example.com/2.jpg',
          ]}
          isOpenImagesGallery={false}
          error={false}
          finding={false}
          pressSummaryImageFromGallery={() => {}}
          closeImagesGallery={() => {}}
          tryGetPlaceDetailsAgain={async () => {}}
        />,
        { theme },
      );

      const containerStyle = extractStyle(
        getByTestId('place_details_container_id').props.style,
      );
      const titleStyle = extractStyle(getByTestId('title_id').props.style);
      const locationIconStyle = extractStyle(
        getByTestId('location_icon_id').props.style,
      );
      const galleryWrapperStyle = extractStyle(
        getByTestId('gallery_summary_wrapper_id').props.style,
      );
      const thumbShadowStyle = extractStyle(
        getByTestId('gallery_summary_image_shadow_0_id').props.style,
      );
      const thumbImageStyle = extractStyle(
        getByTestId('gallery_summary_image_0_id').props.style,
      );

      expect(containerStyle.backgroundColor).toEqual(
        theme.colors.appColors.surface,
      );
      expect(titleStyle.color).toEqual(theme.colors.appColors.mainText);
      expect(titleStyle.fontSize).toEqual(theme.typography.sizes.display);
      expect(locationIconStyle.color).toEqual(
        theme.colors.themeColors.icon.positive,
      );
      expect(galleryWrapperStyle.overflow).not.toEqual('hidden');
      expect(thumbShadowStyle.elevation).toEqual(
        theme.shadows.preview.elevation,
      );
      expect(thumbShadowStyle.shadowOpacity).toEqual(
        theme.shadows.preview.opacity,
      );
      expect(thumbImageStyle.elevation).toBeUndefined();
      expect(containerStyle.flexGrow).toEqual(1);
    },
  );

  test('should keep PlaceDetails root container flexed when showing loading or error overlays', () => {
    const baseProps = {
      title: '',
      description: '',
      location: '',
      myDistanceOfLocal: '',
      amountOfReviews: '',
      rating: '',
      businessHoursSummary: '',
      fullLocation: '',
      contact: '',
      photoOfReviewProfiles: [],
      backgroundImage: '',
      gallerySummaryImages: [],
      isOpenImagesGallery: false,
      pressSummaryImageFromGallery: () => {},
      closeImagesGallery: () => {},
      tryGetPlaceDetailsAgain: async () => {},
    };

    const loadingScreen = renderWithTheme(
      <PlaceDetails {...baseProps} finding error={false} />,
    );
    expect(loadingScreen.queryByTestId('place_details_scroll_id')).toBeNull();
    expect(
      extractStyle(
        loadingScreen.getByTestId('place_details_container_id').props.style,
      ).flexGrow,
    ).toEqual(1);
    expect(loadingScreen.getByTestId('loading_container_id')).toBeTruthy();

    const errorScreen = renderWithTheme(
      <PlaceDetails {...baseProps} finding={false} error />,
    );
    expect(errorScreen.queryByTestId('place_details_scroll_id')).toBeNull();
    expect(errorScreen.getByTestId('error_container_id')).toBeTruthy();
  });

  test.each(themeCases)(
    'should apply $name theme tokens and elevate FilterModal above cards in Search',
    ({ theme }) => {
      const { getByTestId } = renderWithTheme(
        <Provider {...{ filter: new Filter() }}>
          <Search
            searchValue="cafe"
            placeList={placeListFactory(1)}
            changeSearch={() => {}}
            searchTo={async () => {}}
            filter={() => {}}
            showFilterOptions
            showMoreDetails={() => {}}
            goBack={() => {}}
            loadMore={async () => {}}
            loadingMore={false}
            hasNextPage={false}
          />
        </Provider>,
        { theme },
      );

      const containerStyle = extractStyle(
        getByTestId('search_container_id').props.style,
      );
      const filterPanelStyle = extractStyle(
        getByTestId('filter_panel_id').props.style,
      );
      const modalStyle = extractStyle(
        getByTestId('filter_modal_id').props.style,
      );
      const backIconStyle = extractStyle(
        getByTestId('back_icon_id').props.style,
      );

      expect(containerStyle.backgroundColor).toEqual(
        theme.colors.appColors.screenBackground,
      );
      expect(modalStyle.backgroundColor).toEqual(
        theme.colors.appColors.surface,
      );
      expect(modalStyle.borderTopLeftRadius).toEqual(theme.radii.sm);
      expect(Number(filterPanelStyle.elevation)).toBeGreaterThan(
        theme.shadows.card.elevation,
      );
      expect(backIconStyle.color).toEqual(
        theme.colors.themeColors.icon.positive,
      );
    },
  );

  test.each(themeCases)(
    'should apply $name theme tokens and responsive absolute fill to Error component',
    ({ theme }) => {
      const { getByTestId } = renderWithTheme(
        <Error
          content={{ title: 'Erro', message: 'Algo deu errado' }}
          tryAgain={() => {}}
        />,
        { theme },
      );

      const containerStyle = extractStyle(
        getByTestId('error_container_id').props.style,
      );
      const retryStyle = extractStyle(
        getByTestId('button_try_again_id').props.style,
      );
      const sadIconStyle = extractStyle(getByTestId('sad_icon_id').props.style);

      expect(containerStyle.backgroundColor).toEqual(
        theme.colors.appColors.screenBackground,
      );
      expect(containerStyle.top).toEqual(0);
      expect(containerStyle.right).toEqual(0);
      expect(containerStyle.bottom).toEqual(0);
      expect(containerStyle.left).toEqual(0);
      expect(retryStyle.backgroundColor).toEqual(
        theme.colors.themeColors.primary.dark,
      );
      expect(sadIconStyle.color).toEqual(
        theme.colors.themeColors.icon.positive,
      );
    },
  );
});
