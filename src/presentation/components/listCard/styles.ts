import styled from 'styled-components/native';
import { AppThemeShape } from '../../theme/theme';
import { formatShadowCss, formatTextCss } from '../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

export const Container = styled.View`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.listBackground};
  flex-direction: row;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.cardHeight}px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.card)}
`;

export const ImagePlace = styled.Image`
  width: ${({ theme }: ThemeProps) => theme.tokens.cardHeight}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.cardHeight}px;
  border-top-left-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  border-bottom-left-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
`;

export const ContentWrapper = styled.View`
  flex: 1;
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.compact}px;
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.smMd}px;
  justify-content: space-between;
`;

export const Title = styled.Text`
  ${formatTextCss('subtitle')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const LineWrapper = styled.View`
  flex-direction: row;
  align-items: center;
`;

const MetaCaptionText = styled.Text`
  ${formatTextCss('caption')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.textLight};
`;

export const Location = styled(MetaCaptionText)``;

export const DistanceOfLocal = styled(MetaCaptionText)``;

export const AmountOfReviews = styled(MetaCaptionText)``;

export const Rating = styled.Text`
  ${formatTextCss('ratingBold')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const IconWrapper = styled.View`
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.gap.sm}px;
`;

export const FavoriteButton = styled.TouchableOpacity`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surfaceSecondary};
  width: ${({ theme }: ThemeProps) => theme.tokens.iconButtonSize}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.iconButtonSize}px;
  justify-content: center;
  align-items: center;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.iconButton}px;
`;

export const FavoriteWrapper = styled.View`
  padding: ${({ theme }: ThemeProps) => theme.spacings.padding.smMd}px;
`;

export const PlaceButtonWithContent = styled.TouchableOpacity`
  flex: 1;
  flex-direction: row;
`;
