import styled from 'styled-components/native';
import Icon from '../../../assets/fonts/Voy';
import { AppThemeShape } from '../../../theme/theme';
import { formatTextCss } from '../../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

const DetailRow = styled.View`
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.gap.compact}px;
  flex-direction: row;
  align-items: center;
`;

export const BusinessHoursSummaryContainer = styled(DetailRow)`
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
`;

export const FullLocationContainer = styled(DetailRow)``;

export const PhoneContainer = styled(DetailRow)``;

const DetailIconWrapper = styled.View`
  width: ${({ theme }: ThemeProps) => theme.tokens.detailIconBoxSize}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.detailIconBoxSize}px;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surfaceSecondary};
  justify-content: center;
  align-items: center;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.gap.compact}px;
`;

export const BusinessHourIconWrapper = styled(DetailIconWrapper)``;

export const FullLocationIconWrapper = styled(DetailIconWrapper)``;

export const PhoneIconWrapper = styled(DetailIconWrapper)``;

const DetailText = styled.Text`
  flex: 1;
  ${formatTextCss('caption')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const BusinessHours = styled(DetailText)``;

export const FullLocation = styled(DetailText)``;

export const Phone = styled(DetailText)``;

type IconProps = {
  name?: string;
};

const createOutlineIcon = (iconName: string) =>
  styled(Icon).attrs(({ theme }: ThemeProps) => ({
    color: theme.colors.themeColors.icon.positive,
    name: iconName,
    size: 16,
  }))<IconProps>``;

export const ClockOutlineIcon = createOutlineIcon('clock_outline');

export const LocationOutlineIcon = createOutlineIcon('location_outline');

export const PhoneOutlineIcon = createOutlineIcon('phone_outline');
