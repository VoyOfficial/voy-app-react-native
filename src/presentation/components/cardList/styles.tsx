import { Animated, FlatList } from 'react-native';
import styled from 'styled-components/native';
import { ThemeProps } from '../../theme/theme';
import { formatTextCss } from '../../theme/tokens';

type HeaderWrapperProps = {
  hasHeader?: boolean;
};

export const Container = styled.View`
  flex: 1;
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
  style: { flex: 1 },
})`` as unknown as typeof FlatList;

/** Square placeholder matching ListCard height while the next page loads. */
export const SkeletonFrame = styled(Animated.View)`
  width: ${({ theme }: ThemeProps) => theme.tokens.cardHeight}px;
  height: ${({ theme }: ThemeProps) => theme.tokens.cardHeight}px;
  margin-top: ${({ theme }: ThemeProps) => theme.tokens.listGap}px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.card}px;
  /* border (not surfaceSecondary): light theme surfaceSecondary == screen bg */
  background-color: ${({ theme }: ThemeProps) => theme.colors.appColors.border};
  overflow: hidden;
`;

/** Sliding highlight band for the load-more shimmer. */
export const SkeletonShine = styled(Animated.View)`
  position: absolute;
  top: 0;
  bottom: 0;
  width: 42%;
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.contrast};
  opacity: 0.45;
`;
