import styled from 'styled-components/native';
import { BlurView } from '@react-native-community/blur';
import Icon from '../assets/fonts/Voy';
import { ThemeProps } from '../theme/theme';
import { formatTextCss } from '../theme/tokens';

export const Title = styled.Text`
  ${formatTextCss('display')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.padding.section}px;
  margin-bottom: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
`;

export const Description = styled.Text`
  ${formatTextCss('captionBody')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.textMuted};
  margin-bottom: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
`;

const MetaBadgeContainer = styled.View`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surfaceSecondary};
  padding-vertical: ${({ theme }: ThemeProps) => theme.spacings.padding.sm}px;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.compact}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  flex-direction: row;
  align-items: center;
`;

export const LocationContainer = styled(MetaBadgeContainer)`
  flex-shrink: 1;
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.gap.smMd}px;
`;

export const DistanceOfLocalContainer = styled(MetaBadgeContainer)`
  flex-shrink: 0;
`;

const MetaBadgeText = styled.Text`
  ${formatTextCss('caption')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.textLight};
  margin-left: ${({ theme }: ThemeProps) => theme.spacings.gap.sm}px;
  flex-shrink: 1;
`;

export const DistanceOfLocal = styled(MetaBadgeText)`
  flex-shrink: 0;
`;

export const Location = styled(MetaBadgeText)``;

export const ScreenContainer = styled.View`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
`;

export const ScrollContainer = styled.ScrollView.attrs({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: {
    flexGrow: 1,
  },
})`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
`;

export const ContentContainer = styled.View`
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.detail}px;
  padding-bottom: ${({ theme }: ThemeProps) => theme.spacings.padding.xl}px;
  flex: 1;
  z-index: 2;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
  border-top-left-radius: ${({ theme }: ThemeProps) => theme.radii.sheet}px;
  border-top-right-radius: ${({ theme }: ThemeProps) => theme.radii.sheet}px;
  top: -${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
`;

export const DistanceDetailsContainer = styled.View`
  flex-direction: row;
  align-items: center;
  padding-bottom: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.section}px;
`;

type IconProps = {
  name?: string;
};

export const LocationIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  color: theme.colors.themeColors.icon.positive,
  name: 'location',
  size: 11,
}))<IconProps>``;

export const WalkingIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  color: theme.colors.themeColors.icon.positive,
  name: 'walking',
  size: 11,
}))<IconProps>``;

export const BackgroundImage = styled.Image`
  width: 100%;
  height: 100%;
`;

export const ImagesWrapper = styled.View`
  height: ${({ theme }: ThemeProps) => theme.tokens.placeDetailsHeroHeight}px;
  z-index: 1;
  top: 0;
`;

export const GallerySummaryImagesWrapper = styled.View`
  flex-direction: row;
  position: absolute;
  bottom: 0;
  align-self: center;
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.option}px;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.compact}px;
  margin-bottom: ${({ theme }: ThemeProps) =>
    theme.tokens.gallerySummaryBottomOffset}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.overlay}px;
`;

export const GallerySummaryBackdrop = styled.View`
  position: absolute;
  top: 0px;
  left: 0px;
  right: 0px;
  bottom: 0px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.overlay}px;
  overflow: hidden;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.overlay.preview};
`;

export const BlurOfGallerySummaryImages = styled(BlurView).attrs(
  ({ theme }: ThemeProps) => ({
    blurType: 'light',
    blurAmount: 10,
    reducedTransparencyFallbackColor: theme.colors.appColors.surface,
  }),
)`
  position: absolute;
  top: 0px;
  left: 0px;
  bottom: 0px;
  right: 0px;
`;
