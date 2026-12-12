import { HttpStatusCode } from '~/data/http';
import { SearchChangedError } from '~/data/errors';
import { isSearchChangedResponse, throwIfSearchChanged } from '~/data/helpers';

describe('Data: throwIfSearchChanged', () => {
  test('should detect a 400 body that says the search changed', () => {
    expect(
      isSearchChangedResponse(HttpStatusCode.badRequest, {
        message: 'Search changed',
      }),
    ).toBe(true);
    expect(
      isSearchChangedResponse(HttpStatusCode.badRequest, {
        error: 'search changed',
      }),
    ).toBe(true);
    expect(
      isSearchChangedResponse(HttpStatusCode.badRequest, 'search changed'),
    ).toBe(true);
    expect(isSearchChangedResponse(HttpStatusCode.badRequest, 12)).toBe(false);

    const circular: { self?: unknown } = {};
    circular.self = circular;
    expect(isSearchChangedResponse(HttpStatusCode.badRequest, circular)).toBe(
      false,
    );
  });

  test('should ignore other failures', () => {
    expect(
      isSearchChangedResponse(HttpStatusCode.badRequest, {
        message: 'invalid json body',
      }),
    ).toBe(false);
    expect(
      isSearchChangedResponse(HttpStatusCode.internalServerError, {
        message: 'search changed',
      }),
    ).toBe(false);
    expect(isSearchChangedResponse(HttpStatusCode.ok, null)).toBe(false);
  });

  test('should throw SearchChangedError only for that response', () => {
    expect(() =>
      throwIfSearchChanged(HttpStatusCode.badRequest, {
        error: { message: 'search changed' },
      }),
    ).toThrow(SearchChangedError);

    expect(() =>
      throwIfSearchChanged(HttpStatusCode.badRequest, { message: 'nope' }),
    ).not.toThrow();
  });
});
