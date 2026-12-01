import styled from 'styled-components/native';
import Icon from '../../../assets/fonts/Voy';
import { AppThemeShape } from '../../../theme/theme';
import { formatShadowCss, formatTextCss } from '../../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

export const Container = styled.View`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.listBackground};
  border-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.recommendationCardHeight}px;
  width: ${({ theme }: ThemeProps) => theme.tokens.recommendationCardWidth}px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.card)}
`;

export const ImageContent = styled.Image`
  width: ${({ theme }: ThemeProps) => theme.tokens.recommendationCardWidth}px;
  height: ${({ theme }: ThemeProps) =>
    theme.tokens.recommendationImageHeight}px;
  border-top-left-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  border-top-right-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
`;

export const ImageButton = styled.TouchableOpacity``;

export const ContentWrapper = styled.View`
  flex: 1;
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.gap.sm}px;
`;

export const WrapperTitle = styled.View`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

export const WrapperLine = styled.View`
  flex-direction: row;
  align-items: center;
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.gap.xs}px;
`;

export const Save = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  size: 19,
  color: theme.colors.themeColors.icon.muted,
  testID: 'save_icon_id',
}))``;

export const IconWrapper = styled.View`
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.gap.sm}px;
`;

export const IconStartWrapper = styled.View`
  margin-left: ${({ theme }: ThemeProps) => theme.spacings.gap.smMd}px;
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.gap.sm}px;
`;

export const SaveBtn = styled.TouchableOpacity`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surfaceSecondary};
  border-radius: ${({ theme }: ThemeProps) => theme.radii.iconButton}px;
  width: ${({ theme }: ThemeProps) => theme.tokens.iconButtonSize}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.iconButtonSize}px;
  justify-content: center;
  align-items: center;
`;

const RecommendationMetaText = styled.Text`
  ${formatTextCss('caption')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.textLight};
`;

export const DistanceOfLocal = styled(RecommendationMetaText)``;

export const Location = styled(RecommendationMetaText)``;

export const Title = styled.Text`
  ${formatTextCss('subtitle')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const Rating = styled.Text`
  ${formatTextCss('caption')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const Wrapper = styled.View`
  flex-direction: row;
  flex: 1;
  justify-content: space-between;
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.compact}px;
  padding-horizontal: ${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
`;
