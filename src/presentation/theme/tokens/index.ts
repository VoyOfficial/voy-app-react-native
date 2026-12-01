export type ShadowToken = {
  color: string;
  offset: {
    width: number;
    height: number;
  };
  opacity: number;
  radius: number;
  elevation: number;
};

export type TextStyleToken = {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: string;
};

export const spacings = {
  gap: {
    xs: 4,
    sm: 8,
    compact: 10,
    smMd: 12,
    list: 15,
    md: 16,
    screen: 20,
    section: 22,
    lg: 24,
    xl: 32,
    xxl: 40,
    xxxl: 48,
  },
  padding: {
    xs: 4,
    sm: 8,
    compact: 10,
    smMd: 12,
    md: 16,
    screen: 20,
    section: 22,
    lg: 24,
    detail: 26,
    xl: 32,
    xxl: 40,
    xxxl: 48,
  },
};

export const radii = {
  xs: 6,
  sm: 10,
  iconButton: 11,
  input: 13,
  card: 15,
  overlay: 20,
  sheet: 24,
};

export const typography = {
  fonts: {
    lexendLight: 'LexendDeca-Light',
    lexendRegular: 'LexendDeca-Regular',
    lexendMedium: 'LexendDeca-Medium',
    lexendSemiBold: 'LexendDeca-SemiBold',
    lexendBold: 'LexendDeca-Bold',
    baiRegular: 'BaiJamjuree-Regular',
    baiBold: 'BaiJamjuree-Bold',
  },
  sizes: {
    caption: 13,
    body: 15,
    subtitle: 17,
    title: 20,
    errorTitle: 22,
    display: 25,
  },
  lineHeights: {
    caption: 16,
    body: 20,
    subtitle: 21,
    title: 25,
    errorTitle: 28,
    display: 31,
  },
  weights: {
    regular: '400',
    medium: '500',
    semiBold: '600',
    bold: '700',
  },
} as const;

export const textVariants = {
  display: {
    fontFamily: typography.fonts.lexendMedium,
    fontSize: typography.sizes.display,
    lineHeight: typography.lineHeights.display,
    fontWeight: typography.weights.medium,
  },
  errorTitle: {
    fontFamily: typography.fonts.lexendRegular,
    fontSize: typography.sizes.errorTitle,
    lineHeight: typography.lineHeights.errorTitle,
    fontWeight: typography.weights.regular,
  },
  title: {
    fontFamily: typography.fonts.lexendMedium,
    fontSize: typography.sizes.title,
    lineHeight: typography.lineHeights.title,
    fontWeight: typography.weights.medium,
  },
  subtitle: {
    fontFamily: typography.fonts.lexendRegular,
    fontSize: typography.sizes.subtitle,
    lineHeight: typography.lineHeights.subtitle,
    fontWeight: typography.weights.regular,
  },
  body: {
    fontFamily: typography.fonts.lexendRegular,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    fontWeight: typography.weights.regular,
  },
  bodyMedium: {
    fontFamily: typography.fonts.lexendMedium,
    fontSize: typography.sizes.body,
    lineHeight: typography.lineHeights.body,
    fontWeight: typography.weights.medium,
  },
  caption: {
    fontFamily: typography.fonts.lexendRegular,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    fontWeight: typography.weights.regular,
  },
  captionBody: {
    fontFamily: typography.fonts.lexendRegular,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.body,
    fontWeight: typography.weights.regular,
  },
  actionLink: {
    fontFamily: typography.fonts.lexendMedium,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    fontWeight: typography.weights.medium,
  },
  ratingBold: {
    fontFamily: typography.fonts.baiBold,
    fontSize: typography.sizes.caption,
    lineHeight: typography.lineHeights.caption,
    fontWeight: typography.weights.regular,
  },
} as const;

export type TextVariant = keyof typeof textVariants;

export const formatTextCss = (variant: TextVariant): string => {
  const style: TextStyleToken = textVariants[variant];
  return `
    font-family: ${style.fontFamily};
    font-size: ${style.fontSize}px;
    line-height: ${style.lineHeight}px;
    font-weight: ${style.fontWeight};
  `;
};

// Shadow tokens mapped directly from Figma variables (fileKey: A4xRHE4GG5pQr6FCmp4eby)
export const shadows: Record<'card' | 'preview' | 'lightObject', ShadowToken> =
  {
    card: {
      color: '#0A151A',
      offset: { width: 0, height: 0 },
      opacity: 0.03,
      radius: 21,
      elevation: 2,
    },
    preview: {
      color: '#000000',
      offset: { width: -1, height: 5 },
      opacity: 0.7,
      radius: 10,
      elevation: 6,
    },
    lightObject: {
      color: '#5452F6',
      offset: { width: 0, height: 0 },
      opacity: 0.3,
      radius: 15,
      elevation: 6,
    },
  };

export const formatShadowCss = (shadow: ShadowToken): string => `
  shadow-color: ${shadow.color};
  shadow-offset: ${shadow.offset.width}px ${shadow.offset.height}px;
  shadow-opacity: ${shadow.opacity};
  shadow-radius: ${shadow.radius}px;
  elevation: ${shadow.elevation};
`;

export const tokens = {
  listGap: spacings.gap.list,
  listPadding: spacings.padding.screen,
  screenGutter: spacings.padding.screen,
  detailGutter: spacings.padding.detail,
  cardHeight: 115,
  recommendationCardWidth: 277,
  recommendationCardHeight: 243,
  recommendationImageHeight: 155,
  iconButtonSize: 33,
  detailIconBoxSize: 30,
  searchInputHeight: 39,
  placeDetailsHeroHeight: 386,
  galleryThumbWidth: 56,
  galleryThumbHeight: 54,
};
