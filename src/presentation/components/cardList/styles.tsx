import React from 'react';
import { FlatList } from 'react-native';
import styled from 'styled-components/native';
import { AppThemeShape } from '../../theme/theme';
import { formatTextCss } from '../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

type HeaderWrapperProps = {
  hasHeader?: boolean;
};

export const Container = styled.View``;

export const HeaderWrapper = styled.View<HeaderWrapperProps>`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: ${({ theme, hasHeader }: ThemeProps & HeaderWrapperProps) =>
    hasHeader ? theme.spacings.gap.lg : 0}px;
  margin-bottom: ${({ theme, hasHeader }: ThemeProps & HeaderWrapperProps) =>
    hasHeader ? theme.spacings.gap.lg : 0}px;
`;

export const Title = styled.Text`
  ${formatTextCss('title')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const SeeAllButton = styled.TouchableOpacity``;

export const SeeAll = styled.Text`
  ${formatTextCss('actionLink')}
  color: ${({ theme }: ThemeProps) => theme.colors.themeColors.primary.light};
`;

const ItemSeparator = styled.View`
  height: ${({ theme }: ThemeProps) => theme.tokens.listGap}px;
`;

export const List = styled.FlatList.attrs({
  showsVerticalScrollIndicator: false,
  ItemSeparatorComponent: () => <ItemSeparator />,
})`` as unknown as typeof FlatList;
