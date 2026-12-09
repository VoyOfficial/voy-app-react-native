type PaginatedResult<T> = {
  items: T[];
  nextPageToken?: string;
};

export default PaginatedResult;
