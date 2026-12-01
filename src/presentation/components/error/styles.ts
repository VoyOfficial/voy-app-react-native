import { Dimensions } from 'react-native';
import styled from 'styled-components/native';
import { AppThemeShape } from '../../theme/theme';
import { formatShadowCss, formatTextCss } from '../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

const dimensions = Dimensions.get('screen');

export const Container = styled.View`
  position: absolute;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
  justify-content: center;
  align-items: center;
  padding-horizontal: ${({ theme }: ThemeProps) => theme.spacings.padding.lg}px;
  width: ${dimensions.width}px;
  height: ${dimensions.height}px;
`;

export const MessageWrapper = styled.View`
  padding-vertical: ${({ theme }: ThemeProps) => theme.spacings.padding.lg}px;
  align-items: center;
`;

export const ErrorTitle = styled.Text`
  ${formatTextCss('errorTitle')}
  padding: ${({ theme }: ThemeProps) => theme.spacings.padding.xs}px;
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
  text-align: center;
`;

export const ErrorMessage = styled.Text`
  ${formatTextCss('body')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
  text-align: center;
`;

export const RetryButton = styled.TouchableOpacity`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.dark};
  padding-vertical: ${({ theme }: ThemeProps) => theme.spacings.padding.smMd}px;
  padding-horizontal: ${({ theme }: ThemeProps) => theme.spacings.padding.lg}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.lightObject)}
`;

export const RetryButtonLabel = styled.Text`
  ${formatTextCss('bodyMedium')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.contrast};
`;
