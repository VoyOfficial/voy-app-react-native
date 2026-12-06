import React from 'react';
import { StatusBar } from 'react-native';
import { render } from '@testing-library/react-native';
import Main from '../../src/main';

jest.mock('../../src/main/navigation/navigation', () => ({
  __esModule: true,
  default: () => null,
}));

jest.mock('../../src/main/navigation', () => ({
  Routes: { HOME: 'HOME' },
  getScreensStack: jest.fn(() => null),
  setTopLevelNavigator: jest.fn(),
}));

jest.mock('../../src/main/stores', () => ({}));

describe('Main', () => {
  test('should render a translucent transparent Android status bar with dark content', () => {
    const { UNSAFE_getByType } = render(<Main screensStack={null} />);
    const statusBar = UNSAFE_getByType(StatusBar);

    expect(statusBar.props.barStyle).toEqual('dark-content');
    expect(statusBar.props.backgroundColor).toEqual('transparent');
    expect(statusBar.props.translucent).toEqual(true);
  });
});
