import React from 'react';
import Loading from '../../../../src/presentation/components/loading';
import {
  darkTheme,
  lightTheme,
} from '../../../../src/presentation/theme/theme';
import { renderWithTheme } from '../../helpers/renderWithTheme';

describe('Components: Loading', () => {
  test('should render loading indicator with light theme tokens', () => {
    const { getByTestId } = renderWithTheme(<Loading />, { theme: lightTheme });

    const container = getByTestId('loading_container_id');
    const indicator = getByTestId('loading_animation_id');

    expect(container.props.style.backgroundColor).toEqual(
      lightTheme.colors.appColors.screenBackground,
    );
    expect(container.props.style.top).toEqual(0);
    expect(container.props.style.right).toEqual(0);
    expect(container.props.style.bottom).toEqual(0);
    expect(container.props.style.left).toEqual(0);
    expect(indicator.props.color).toEqual(
      lightTheme.colors.themeColors.primary.dark,
    );
    expect(indicator.props.accessibilityLabel).toEqual('Carregando');
  });

  test('should render loading indicator with dark theme tokens', () => {
    const { getByTestId } = renderWithTheme(<Loading />, { theme: darkTheme });

    const container = getByTestId('loading_container_id');
    const indicator = getByTestId('loading_animation_id');

    expect(container.props.style.backgroundColor).toEqual(
      darkTheme.colors.appColors.screenBackground,
    );
    expect(indicator.props.color).toEqual(
      darkTheme.colors.themeColors.primary.dark,
    );
  });
});
