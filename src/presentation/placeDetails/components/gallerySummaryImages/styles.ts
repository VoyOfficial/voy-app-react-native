import styled from 'styled-components/native';
import { AppThemeShape } from '../../../theme/theme';
import { formatShadowCss, formatTextCss } from '../../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

export const GallerySummaryImageButton = styled.TouchableOpacity``;

export const GallerySummaryImageBackground = styled.View`
  width: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbWidth}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbHeight}px;
  position: absolute;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.overlay.dark};
  right: 0;
  z-index: 1;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  margin-right: 5px;
`;

export const GallerySummaryImage = styled.Image`
  width: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbWidth}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbHeight}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  margin-horizontal: 5px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.preview)}
`;

export const MostAvailableNumberOfImages = styled.Text`
  ${formatTextCss('subtitle')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.contrast};
`;

export const WrapperMostAvailableNumberOfImages = styled.View`
  position: absolute;
  z-index: 2;
  width: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbWidth}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbHeight}px;
  justify-content: center;
  align-items: center;
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.xs}px;
`;
