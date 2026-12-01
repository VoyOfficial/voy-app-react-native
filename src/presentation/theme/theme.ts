import colors from './colors';
import { radii, shadows, spacings, tokens, typography } from './tokens';

export type ThemeMode = 'light' | 'dark';

const buildTheme = (mode: ThemeMode) => ({
  colors: colors(mode),
  tokens,
  spacings,
  radii,
  typography,
  shadows,
});

export const lightTheme = buildTheme('light');
export const darkTheme = buildTheme('dark');

export const themes = {
  light: lightTheme,
  dark: darkTheme,
};

export type AppThemeShape = typeof lightTheme;
export type ThemeProps = { theme: AppThemeShape };
