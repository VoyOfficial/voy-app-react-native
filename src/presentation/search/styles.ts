import styled from 'styled-components/native';
import { ThemeProps } from '../theme/theme';
import { formatShadowCss } from '../theme/tokens';
import Icon from '../assets/fonts/Voy';

export const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
  padding-top: ${({ theme }: ThemeProps) =>
    theme.tokens.searchHeaderTopOffset}px;
`;

export const HeaderWrapper = styled.View`
  flex-direction: row;
  width: 100%;
  justify-content: center;
  align-items: center;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
`;

export const BackButton = styled.TouchableOpacity`
  padding-right: ${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
`;

export const BackIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  size: 24,
  color: theme.colors.themeColors.icon.positive,
}))``;

export const FilterButtonWrapper = styled.View`
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
`;

export const FilterButton = styled.TouchableOpacity``;

export const FilterIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  size: 22.5,
  color: theme.colors.themeColors.icon.positive,
}))``;

export const SearchInputWrapper = styled.View`
  flex: 1;
`;

export const SearchInput = styled.TextInput.attrs(({ theme }: ThemeProps) => ({
  placeholderTextColor: theme.colors.themeColors.primary.textLight,
}))`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
  font-family: ${({ theme }: ThemeProps) =>
    theme.typography.fonts.lexendRegular};
  font-size: ${({ theme }: ThemeProps) => theme.typography.sizes.caption}px;
  min-height: ${({ theme }: ThemeProps) => theme.tokens.searchInputHeight}px;
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.compact}px;
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
  padding-right: ${({ theme }: ThemeProps) => theme.spacings.padding.xxl}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.input}px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.card)}
`;

export const SearchIconWrapper = styled.View`
  position: absolute;
  top: 0px;
  right: 0px;
  bottom: 0px;
  justify-content: center;
  align-items: center;
  padding-right: ${({ theme }: ThemeProps) => theme.spacings.padding.compact}px;
`;

export const SearchIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  size: 22.5,
  color: theme.colors.themeColors.icon.search,
}))``;

export const CardListWrapper = styled.View`
  flex: 1;
  margin-horizontal: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
`;

export const FilterModalWrapper = styled.View`
  margin-horizontal: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
  position: absolute;
  top: ${({ theme }: ThemeProps) => theme.tokens.filterModalTopOffset}px;
  left: 0;
  right: 0;
  z-index: ${({ theme }: ThemeProps) => theme.tokens.overlayElevation};
  elevation: ${({ theme }: ThemeProps) => theme.tokens.overlayElevation};
`;
