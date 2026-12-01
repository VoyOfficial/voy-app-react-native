const colorsLight = {
  primary: {
    light: '#5742E0',
    dark: '#5452F6',
    contrast: '#FFFFFF',
    contrastLight: '#F8F8FF',
    text: '#212121',
    textLight: '#AEAEAE',
    textMuted: '#B3B3B3',
    textDark: '#E6E6FA',
  },
  secondary: {
    light: '#6C7B7F',
    dark: '#5A6B6F',
  },
  icon: {
    positive: '#222222',
    muted: '#C5CACC',
    search: '#B3B3B3',
    star: '#FFAB5E',
  },
  overlay: {
    dark: 'rgba(0, 0, 0, 0.5)',
    preview: 'rgba(0, 0, 0, 0.3)',
  },
  neutral: {
    0: '#FFFFFF',
    10: '#F8F9FA',
    20: '#F1F5F6',
    25: '#F1F5F6',
    30: '#212121',
    40: '#9E9E9E',
    50: '#FFFFFF',
    60: '#E6E6E6',
    70: '#E6E6E6',
    80: '#424242',
    100: '#FFFFFF',
  },
};

const colorsDark = {
  primary: {
    light: '#7C79FF',
    dark: '#6B68FF',
    contrast: '#FFFFFF',
    contrastLight: '#F8F8FF',
    text: '#FFFFFF',
    textLight: '#B0B3B8',
    textMuted: '#9EA4AA',
    textDark: '#E6E6FA',
  },
  secondary: {
    light: '#8A9499',
    dark: '#6C7B7F',
  },
  icon: {
    positive: '#F5F5F5',
    muted: '#8E9499',
    search: '#9EA4AA',
    star: '#FFAB5E',
  },
  overlay: {
    dark: 'rgba(0, 0, 0, 0.65)',
    preview: 'rgba(0, 0, 0, 0.45)',
  },
  neutral: {
    0: '#FFFFFF',
    10: '#121212',
    20: '#1E1E1E',
    25: '#2A2D30',
    30: '#FFFFFF',
    40: '#B0B3B8',
    50: '#757575',
    60: '#2F3336',
    70: '#2F3336',
    80: '#E0E0E0',
    100: '#1E1E1E',
  },
};

const appColors = (theme: 'light' | 'dark') => {
  const palette = theme === 'light' ? colorsLight : colorsDark;
  const isLight = theme === 'light';

  return {
    screenBackground: isLight ? palette.neutral[20] : palette.neutral[10],
    surface: isLight ? palette.neutral[0] : palette.neutral[20],
    surfaceSecondary: palette.neutral[25],
    border: palette.neutral[60],
    listBackground: palette.neutral[100],
    mainBackground: palette.neutral[80],
    mainText: palette.neutral[30],
    mainTextContrast: palette.neutral[40],
  };
};

function colors(theme: 'light' | 'dark') {
  return {
    appColors: appColors(theme),
    themeColors: theme === 'light' ? colorsLight : colorsDark,
  };
}

export default colors;
export { colorsLight, colorsDark };
