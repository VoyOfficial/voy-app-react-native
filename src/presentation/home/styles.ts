import styled from 'styled-components/native';
import { ThemeProps } from '../theme/theme';
import { formatShadowCss } from '../theme/tokens';

export const Container = styled.View`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
`;

export const SearchHeader = styled.View`
  height: ${({ theme }: ThemeProps) => theme.tokens.homeSearchHeaderHeight}px;
  width: 100%;
  justify-content: flex-end;
  align-items: flex-end;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
  margin-bottom: ${({ theme }: ThemeProps) => theme.spacings.gap.xl}px;
`;

export const SearchButton = styled.TouchableOpacity`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
  min-height: ${({ theme }: ThemeProps) => theme.tokens.searchInputHeight}px;
  padding-vertical: ${({ theme }: ThemeProps) => theme.spacings.padding.sm}px;
  padding-horizontal: ${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  justify-content: center;
  align-items: center;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.card)}
`;

export const DiscoverSection = styled.View`
  flex: 1;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
`;
