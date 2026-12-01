import { Dimensions } from 'react-native';
import styled from 'styled-components/native';
import { AppThemeShape } from '../../theme/theme';

type ThemeProps = { theme: AppThemeShape };

const dimensions = Dimensions.get('screen');

export const Container = styled.View`
  position: absolute;
  width: ${dimensions.width}px;
  height: ${dimensions.height}px;
  justify-content: center;
  align-items: center;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.screenBackground};
`;
