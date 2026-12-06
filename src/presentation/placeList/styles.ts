import styled from 'styled-components/native';
import { ThemeProps } from '../theme/theme';

type WrapperProps = {
  paddingTop: number;
};

export const Wrapper = styled.View<WrapperProps>`
  flex: 1;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
  padding-top: ${({ paddingTop }: WrapperProps) => paddingTop}px;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
`;
