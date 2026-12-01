import styled from 'styled-components/native';
import { ThemeProps } from '../../theme/theme';
import { formatShadowCss, formatTextCss } from '../../theme/tokens';
import Icon from '../../assets/fonts/Voy';

export const OptionButton = styled.TouchableOpacity`
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.option}px;
  border-bottom-width: 1px;
  border-color: ${({ theme }: ThemeProps) => theme.colors.appColors.border};
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  margin-left: ${({ theme }: ThemeProps) => theme.spacings.padding.xxl}px;
  margin-right: ${({ theme }: ThemeProps) => theme.spacings.padding.lg}px;
`;

export const OptionLabel = styled.Text`
  ${formatTextCss('body')}
  color: ${({ theme }: ThemeProps) =>
    theme.colors.themeColors.primary.textLight};
`;

type OptionSelectionIconProps = {
  selected?: boolean;
};

export const OptionSelectionIcon = styled.View<OptionSelectionIconProps>`
  width: 12px;
  height: 12px;
  border-width: 1px;
  border-radius: ${({ theme }: ThemeProps) => theme.radii.xs}px;
  border-color: ${({
    selected,
    theme,
  }: ThemeProps & OptionSelectionIconProps) =>
    selected
      ? theme.colors.themeColors.primary.light
      : theme.colors.themeColors.icon.muted};
  background-color: ${({
    selected,
    theme,
  }: ThemeProps & OptionSelectionIconProps) =>
    selected
      ? theme.colors.themeColors.primary.light
      : theme.colors.appColors.surface};
`;

export const Container = styled.View`
  background-color: ${({ theme }: ThemeProps) =>
    theme.colors.appColors.surface};
  border-radius: ${({ theme }: ThemeProps) => theme.radii.sm}px;
  ${({ theme }: ThemeProps) => formatShadowCss(theme.shadows.card)}
`;

const SectionToggleButton = styled.TouchableOpacity`
  flex-direction: row;
  padding-vertical: ${({ theme }: ThemeProps) =>
    theme.spacings.padding.modalHeader}px;
  border-bottom-width: 1px;
  border-color: ${({ theme }: ThemeProps) => theme.colors.appColors.border};
  padding-left: ${({ theme }: ThemeProps) => theme.spacings.padding.section}px;
  padding-right: ${({ theme }: ThemeProps) => theme.spacings.padding.md}px;
  justify-content: space-between;
  align-items: center;
`;

export const OrderByButton = styled(SectionToggleButton)``;

export const FilterByButton = styled(SectionToggleButton)``;

export const OrderByLabelWrapper = styled.View`
  flex-direction: row;
`;

const SectionLabel = styled.Text`
  ${formatTextCss('body')}
  color: ${({ theme }: ThemeProps) => theme.colors.appColors.mainText};
`;

export const OrderByLabel = styled(SectionLabel)``;

export const FilterByLabel = styled(SectionLabel)``;

export const OrderBySelected = styled.Text`
  ${formatTextCss('body')}
  color: ${({ theme }: ThemeProps) => theme.colors.themeColors.primary.dark};
`;

export const ArrowIcon = styled(Icon).attrs(({ theme }: ThemeProps) => ({
  size: 24,
  color: theme.colors.themeColors.icon.positive,
}))``;

export const OrderOptionsWrapper = styled.View``;

export const FilterOptionsWrapper = styled.View``;
