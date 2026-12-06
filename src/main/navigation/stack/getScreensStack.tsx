import React from 'react';
import styled from 'styled-components/native';
import HomeFactory from '../../factories/presentation/homeFactory';
import { Routes } from '../routes';
import PlaceDetailsFactory from '../../factories/presentation/placeDetailsFactory';
import Icon from '../../../presentation/assets/fonts/Voy';
import { ThemeProps } from '../../../presentation/theme/theme';
import { formatShadowCss } from '../../../presentation/theme/tokens';
import Actions from '../Actions';
import { navigator } from '../index';
import PlaceListFactory from '../../factories/presentation/placeListFactory';
import SearchFactory from '../../../../src/main/factories/presentation/searchFactory';
import { Stack } from './stackNavigation';

const getScreensStack = () => {
  return (
    <>
      <Stack.Screen options={{ headerShown: false }} name={Routes.HOME}>
        {(props) => <HomeFactory {...props} />}
      </Stack.Screen>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <HeaderLeftButtonWithBackgroundWhite
              testID="header_back_button_id"
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              onPress={new Actions(navigator).goBack}
            >
              <BackHeaderIcon name="arrow_left" size={32} />
            </HeaderLeftButtonWithBackgroundWhite>
          ),
          headerTransparent: true,
          headerStyle: { backgroundColor: 'transparent' },
          headerBackTitleVisible: false,
          title: '',
          headerShadowVisible: false,
          statusBarTranslucent: true,
          statusBarColor: 'transparent',
        }}
        name={Routes.PLACE_DETAILS}
      >
        {(props) => <PlaceDetailsFactory {...props} />}
      </Stack.Screen>
      <Stack.Screen
        options={{
          headerLeft: () => (
            <HeaderLeftButtonBack
              testID="header_back_button_id"
              accessibilityRole="button"
              accessibilityLabel="Voltar"
              onPress={new Actions(navigator).goBack}
            >
              <BackHeaderIcon name="arrow_left" size={32} />
            </HeaderLeftButtonBack>
          ),
          headerTransparent: true,
          headerStyle: { backgroundColor: 'transparent' },
          headerBackTitleVisible: false,
          title: '',
          headerShadowVisible: false,
          statusBarTranslucent: true,
          statusBarColor: 'transparent',
        }}
        name={Routes.PLACE_LIST}
      >
        {(props) => <PlaceListFactory {...props} />}
      </Stack.Screen>
      <Stack.Screen
        options={{
          headerBackVisible: false,
          headerTransparent: true,
          headerStyle: { backgroundColor: 'transparent' },
          headerBackTitleVisible: false,
          title: '',
          headerShadowVisible: false,
          statusBarTranslucent: true,
          statusBarColor: 'transparent',
        }}
        name={Routes.SEARCH}
      >
        {(props) => <SearchFactory {...props} />}
      </Stack.Screen>
    </>
  );
};

const BackHeaderIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  color: theme.colors.themeColors.icon.positive,
}))``;

const HeaderLeftButtonBack = styled.TouchableOpacity`
  justify-content: center;
  align-items: center;
  margin-left: -${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.sm}px;
  padding-top: ${({ theme }: ThemeProps) => theme.spacings.padding.tight}px;
  padding-bottom: ${({ theme }: ThemeProps) => theme.spacings.padding.tight}px;
  padding-right: ${({ theme }: ThemeProps) => theme.spacings.padding.tight}px;
`;

const HeaderLeftButtonWithBackgroundWhite = styled(HeaderLeftButtonBack)`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
  border-top-right-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  border-bottom-right-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.card)}
`;

export default getScreensStack;
