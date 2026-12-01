import styled from 'styled-components/native';
import { ThemeProps } from '../../../theme/theme';
import { formatShadowCss, formatTextCss } from '../../../theme/tokens';

export const GallerySummaryImageButton = styled.TouchableOpacity``;

export const GallerySummaryImageShadow = styled.View`
  width: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbWidth}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.galleryThumbHeight}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  margin-horizontal: ${({ theme }: ThemeProps) => theme.spacings.gap.thumb}px;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.preview)}
`;

export const GallerySummaryImageBackground = styled.View`
  position: absolute;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.overlay.dark};
  z-index: 1;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
`;

export const GallerySummaryImage = styled.Image`
  width: 100%;
  height: 100%;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
`;

export const MostAvailableNumberOfImages = styled.Text`
  ${formatTextCss('subtitle')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.contrast};
`;

export const WrapperMostAvailableNumberOfImages = styled.View`
  position: absolute;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: 2;
  justify-content: center;
  align-items: center;
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.xs}px;
`;
