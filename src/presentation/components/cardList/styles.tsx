import { Animated, FlatList } from 'react-native';
import styled from 'styled-components/native';
import { ThemeProps } from '../../theme/theme';
import { formatTextCss } from '../../theme/tokens';

type HeaderWrapperProps = {
  hasHeader?: boolean;
};

type FillViewportProps = {
  fillViewport?: boolean;
};

export const Container = styled.View<FillViewportProps>`
  ${({ fillViewport }: FillViewportProps) =>
    fillViewport ? 'flex: 1;' : ''}
`;

export const HeaderWrapper = styled.View<HeaderWrapperProps>`
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-top: ${({ theme, hasHeader }: ThemeProps & HeaderWrapperProps) =>
    hasHeader ? theme.spacings.gap.lg : 0}px;
  margin-bottom: ${({ theme, hasHeader }: ThemeProps & HeaderWrapperProps) =>
    hasHeader ? theme.spacings.gap.lg : 0}px;
`;

export const Title = styled.Text`
  ${formatTextCss('title')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const SeeAllButton = styled.TouchableOpacity``;

export const SeeAll = styled.Text`
  ${formatTextCss('actionLink')}
  color: ${({ theme }: ThemeProps) => theme.colors.themeColors.primary.light};
`;

const ItemSeparator = styled.View`
  height: ${({ theme }: ThemeProps) => theme.tokens.listGap}px;
`;

export const List = styled.FlatList.attrs({
  showsVerticalScrollIndicator: false,
  ItemSeparatorComponent: ItemSeparator,
})`` as unknown as typeof FlatList;

export const SkeletonFrame = styled(Animated.View)`
  align-self: stretch;
  width: 100%;
  height: ${({ theme }: ThemeProps) => theme.tokens.cardHeight}px;
  margin-top: ${({ theme }: ThemeProps) => theme.tokens.listGap}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  background-color: ${({ theme }: ThemeProps) => theme.colors.appColors.border};
  overflow: hidden;
`;

export const SkeletonShine = styled(Animated.View)`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 35%;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.contrast};
  opacity: 0.45;
`;
