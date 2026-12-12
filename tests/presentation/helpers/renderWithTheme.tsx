import React, { ReactElement } from 'react';
import { ThemeProvider } from 'styled-components/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { RenderOptions, render } from '@testing-library/react-native';
import { lightTheme } from '../../../src/presentation/theme/theme';
import { createTestQueryClient } from './queryClientWrapper';

interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  theme?: typeof lightTheme;
}

export function renderWithTheme(
  ui: ReactElement,
  { theme = lightTheme, ...renderOptions }: CustomRenderOptions = {},
) {
  const queryClient = createTestQueryClient();

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>{children}</ThemeProvider>
      </QueryClientProvider>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

export * from '@testing-library/react-native';
