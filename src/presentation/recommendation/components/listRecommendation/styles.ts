import { FlatList, TouchableWithoutFeedback } from 'react-native';
import styled from 'styled-components/native';
import { AppThemeShape } from '../../../theme/theme';
import { formatTextCss, spacings } from '../../../theme/tokens';

type ThemeProps = { theme: AppThemeShape };

export const Container = styled.View`
  width: 100%;
`;

export const Wrapper = styled.View`
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  padding-horizontal: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.screen}px;
`;

export const Title = styled.Text`
  ${formatTextCss('title')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const Button = styled(TouchableWithoutFeedback)``;

export const TextButton = styled.Text`
  ${formatTextCss('actionLink')}
  color: ${({ theme }: ThemeProps) => theme.colors.themeColors.primary.light};
`;

export const Content = styled.View`
  margin-top: ${({ theme }: ThemeProps) => theme.spacings.gap.screen}px;
`;

const ItemSeparator = styled.View`
  width: ${({ theme }: ThemeProps) => theme.tokens.listGap}px;
`;

export const List = styled.FlatList.attrs({
  horizontal: true,
  showsHorizontalScrollIndicator: false,
  ItemSeparatorComponent: ItemSeparator,
  contentContainerStyle: {
    paddingHorizontal: spacings.padding.screen,
    paddingVertical: spacings.padding.xs,
  },
})`` as unknown as typeof FlatList;
