import styled from 'styled-components/native';
import { ThemeProps } from '../theme/theme';

export const Wrapper = styled.View`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
  padding-top: ${({ theme }: ThemeProps) => theme.spacings.padding.xxl}px;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
`;
