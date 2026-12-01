import styled from 'styled-components/native';
import Icon from '../../../assets/fonts/Voy';
import { AppThemeShape } from '../../../theme/theme';
import { formatTextCss } from '../../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

export const ReviewContainer = styled.View`
  flex-direction: row;
  justify-content: space-between;
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.section}px;
  border-bottom-width: 1px;
  border-top-width: 1px;
  border-color: ${({ theme }: ThemeProps) => theme.colors.appColors.border};
  align-items: center;
`;

export const AmountOfReviewsContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

export const ProfileOfReviewProfilesWrapper = styled.View`
  flex-direction: row;
  margin-right: -11px;
`;

export const ProfileImage = styled.Image`
  width: 31px;
  height: 31px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  border-width: 3px;
  border-color: ${({ theme }: ThemeProps) => theme.colors.appColors.surface};
`;

export const AmountOfReviews = styled.Text`
  ${formatTextCss('caption')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
  text-decoration-line: underline;
`;

export const RatingContainer = styled.View`
  flex-direction: row;
  align-items: center;
`;

type IconProps = {
  name?: string;
};

export const StarIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  color: theme.colors.themeColors.icon.star,
  name: 'star',
  size: 12,
}))<IconProps>``;

export const Rating = styled.Text`
  ${formatTextCss('subtitle')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
  margin-left: ${({ theme }: ThemeProps) => theme.spacings.gap.sm}px;
`;
