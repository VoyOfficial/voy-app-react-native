import { buildUrlWithQuery } from '~/data/helpers';

describe('Data: buildUrlWithQuery', () => {
  test('omits undefined query values', () => {
    expect(
      buildUrlWithQuery('https://api.example/places', {
        latitude: '-23.55',
        longitude: '-46.63',
        nextPageToken: undefined,
      }),
    ).toBe('https://api.example/places?latitude=-23.55&longitude=-46.63');
  });

  test('includes nextPageToken when provided', () => {
    expect(
      buildUrlWithQuery('https://api.example/places', {
        latitude: '-23.55',
        longitude: '-46.63',
        nextPageToken: 'e2e-page-2',
      }),
    ).toBe(
      'https://api.example/places?latitude=-23.55&longitude=-46.63&nextPageToken=e2e-page-2',
    );
  });

  test('does not call URLSearchParams.set (Hermes / RN 0.69 gap)', () => {
    const Original = (
      global as typeof globalThis & { URLSearchParams: typeof URLSearchParams }
    ).URLSearchParams;
    let setCalled = false;

    class HermesLikeURLSearchParams extends Original {
      set(name: string, value: string): void {
        void name;
        void value;
        setCalled = true;
        throw new Error('URLSearchParams.set is not implemented');
      }
    }

    (
      global as typeof globalThis & { URLSearchParams: typeof URLSearchParams }
    ).URLSearchParams = HermesLikeURLSearchParams;

    try {
      expect(() =>
        buildUrlWithQuery('https://api.example/search', {
          place: 'cafe',
          latitude: '-23.55',
          longitude: '-46.63',
          nextPageToken: 'e2e-page-2',
        }),
      ).not.toThrow();
      expect(setCalled).toBe(false);
    } finally {
      (
        global as typeof globalThis & {
          URLSearchParams: typeof URLSearchParams;
        }
      ).URLSearchParams = Original;
    }
  });
});
