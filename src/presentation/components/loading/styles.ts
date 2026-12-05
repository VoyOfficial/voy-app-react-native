import styled from 'styled-components/native';
import { ThemeProps } from '../../theme/theme';

export const Container = styled.View`
  position: absolute;
  top: 0px;
  right: 0px;
  bottom: 0px;
  left: 0px;
  z-index: ${({ theme }: ThemeProps) => theme.tokens.blockingOverlayElevation};
  elevation: ${({ theme }: ThemeProps) =>
    theme.tokens.blockingOverlayElevation};
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
`;
