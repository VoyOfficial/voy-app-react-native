import { HttpStatusCode } from '../http';
import SearchChangedError from '../errors/searchChangedError';

const SEARCH_CHANGED_MARK = 'search changed';

const bodyText = (body: unknown): string => {
  if (typeof body === 'string') {
    return body;
  }

  if (body === null || body === undefined || typeof body !== 'object') {
    return '';
  }

  try {
    return JSON.stringify(body);
  } catch {
    return '';
  }
};

export const isSearchChangedResponse = (
  statusCode: number,
  body: unknown,
): boolean =>
  statusCode === HttpStatusCode.badRequest &&
  bodyText(body).toLowerCase().includes(SEARCH_CHANGED_MARK);

export const throwIfSearchChanged = (
  statusCode: number,
  body: unknown,
): void => {
  if (isSearchChangedResponse(statusCode, body)) {
    throw new SearchChangedError();
  }
};
