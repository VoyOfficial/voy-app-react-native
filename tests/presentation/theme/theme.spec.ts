import {
  darkTheme,
  lightTheme,
  themes,
} from '../../../src/presentation/theme/theme';
import {
  formatShadowCss,
  formatTextCss,
  radii,
  shadows,
  spacings,
  tokens,
  typography,
} from '../../../src/presentation/theme/tokens';

describe('Presentation: Theme', () => {
  test('should preserve base spacing scale and expose Figma spacing tokens', () => {
    expect(spacings.gap).toMatchObject({
      xs: 4,
      thumb: 5,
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
    });
    expect(spacings.padding).toMatchObject({
      xs: 4,
      tight: 6,
      sm: 8,
      compact: 10,
      smMd: 12,
      option: 14,
      md: 16,
      modalHeader: 18,
      screen: 20,
      section: 22,
      lg: 24,
      detail: 26,
      xl: 32,
      xxl: 40,
      xxxl: 48,
    });
    expect(tokens.listGap).toBe(15);
    expect(tokens.listPadding).toBe(20);
  });

  test('should expose Figma shadow tokens and format React Native shadow CSS', () => {
    expect(shadows.card).toEqual({
      color: '#0A151A',
      offset: { width: 0, height: 0 },
      opacity: 0.03,
      radius: 21,
      elevation: 2,
    });
    expect(shadows.preview).toEqual({
      color: '#000000',
      offset: { width: -1, height: 5 },
      opacity: 0.7,
      radius: 10,
      elevation: 6,
    });
    expect(shadows.lightObject).toEqual({
      color: '#5452F6',
      offset: { width: 0, height: 0 },
      opacity: 0.3,
      radius: 15,
      elevation: 6,
    });

    const css = formatShadowCss(shadows.preview);
    expect(css).toContain('shadow-color: #000000;');
    expect(css).toContain('shadow-offset: -1px 5px;');
    expect(css).toContain('shadow-opacity: 0.7;');
    expect(css).toContain('shadow-radius: 10px;');
    expect(css).toContain('elevation: 6;');
  });

  test('should expose typography and radii tokens matching Figma prototype', () => {
    expect(typography.fonts.lexendRegular).toBe('LexendDeca-Regular');
    expect(typography.fonts.lexendMedium).toBe('LexendDeca-Medium');
    expect(typography.fonts.baiBold).toBe('BaiJamjuree-Bold');
    expect(typography.sizes).toEqual({
      caption: 13,
      body: 15,
      subtitle: 17,
      title: 20,
      errorTitle: 22,
      display: 25,
    });
    expect(radii).toEqual({
      xs: 6,
      sm: 10,
      iconButton: 11,
      input: 13,
      card: 15,
      overlay: 20,
      sheet: 24,
    });

    const displayCss = formatTextCss('display');
    expect(displayCss).toContain('font-family: LexendDeca-Medium;');
    expect(displayCss).toContain('font-size: 25px;');
    expect(displayCss).toContain('line-height: 31px;');
    expect(displayCss).not.toContain('font-weight:');
  });

  test('should provide high-contrast light and dark color palettes including Figma Icon Positive', () => {
    expect(lightTheme.colors.themeColors.icon.positive).toBe('#222222');
    expect(lightTheme.colors.appColors.screenBackground).toBe('#F1F5F6');
    expect(lightTheme.colors.appColors.surface).toBe('#FFFFFF');
    expect(lightTheme.colors.appColors.mainText).toBe('#212121');

    expect(darkTheme.colors.themeColors.icon.positive).toBe('#F5F5F5');
    expect(darkTheme.colors.appColors.screenBackground).toBe('#121212');
    expect(darkTheme.colors.appColors.surface).toBe('#1E1E1E');
    expect(darkTheme.colors.appColors.surfaceSecondary).toBe('#2A2D30');
    expect(darkTheme.colors.appColors.mainText).toBe('#FFFFFF');
    expect(darkTheme.colors.appColors.mainTextContrast).not.toBe('#000000');

    expect(themes.light).toBe(lightTheme);
    expect(themes.dark).toBe(darkTheme);
  });
});
