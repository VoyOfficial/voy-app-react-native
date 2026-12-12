export default class SearchChangedError extends Error {
  constructor() {
    super();
    this.message =
      'Search changed. The page token no longer matches this search.';
    this.name = 'SearchChangedError';
  }
}
