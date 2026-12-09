/**
 * Build `base?a=1&b=2` without calling URLSearchParams#set.
 * React Native / Hermes (RN 0.69) throws "URLSearchParams.set is not implemented".
 */
const buildUrlWithQuery = (
  baseUrl: string,
  query: Record<string, string | undefined>,
): string => {
  const entries: Record<string, string> = {};
  Object.keys(query).forEach((key) => {
    const value = query[key];
    if (value !== undefined) {
      entries[key] = value;
    }
  });
  const params = new URLSearchParams(entries);
  const serialized = params.toString();
  return serialized ? `${baseUrl}?${serialized}` : baseUrl;
};

export default buildUrlWithQuery;
