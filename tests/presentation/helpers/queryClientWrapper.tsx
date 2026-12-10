import React, { ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react-native';
import { createAppQueryClient } from '../../../src/presentation/cache';

const clients = new Set<QueryClient>();

afterEach(() => {
  clients.forEach((client) => {
    client.clear();
    client.unmount();
  });
  clients.clear();
  jest.clearAllTimers();
});

export const createTestQueryClient = (): QueryClient => {
  const client = createAppQueryClient(Number.POSITIVE_INFINITY);
  clients.add(client);
  return client;
};

export const renderHookWithClient = <T,>(
  callback: () => T,
  queryClient: QueryClient,
) => {
  clients.add(queryClient);
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return {
    queryClient,
    ...renderHook(callback, { wrapper }),
  };
};

export const renderHookWithQueryClient = <T,>(callback: () => T) =>
  renderHookWithClient(callback, createTestQueryClient());
