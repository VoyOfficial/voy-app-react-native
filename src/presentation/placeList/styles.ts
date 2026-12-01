import styled from 'styled-components/native';
import { AppThemeShape } from '../theme/theme';

type ThemeProps = { theme: AppThemeShape };

export const Wrapper = styled.View`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
  padding-top: ${({ theme }: ThemeProps) => theme.spacings.padding.xxl}px;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
`;
