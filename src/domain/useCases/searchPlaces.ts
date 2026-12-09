import { PaginatedResult, SearchPlaceModel } from '../models';
import { FilterParam, Location } from '../params';

export default interface SearchPlaces {
  search(
    place: string,
    { types, ordination }: FilterParam,
    location: Location,
    nextPageToken?: string,
  ): Promise<PaginatedResult<SearchPlaceModel>>;
}
