export const isSearchChangedError = (error: unknown): boolean =>
  error instanceof Error && error.name === 'SearchChangedError';
