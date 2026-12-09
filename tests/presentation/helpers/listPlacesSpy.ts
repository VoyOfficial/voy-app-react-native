import { ListPlaces } from '~/domain/useCases';
import { PaginatedResult, PlaceModel } from '~/domain/models';
import placeListFactory from './placeListFactory';

export class ListPlacesSpy implements ListPlaces {
  listCalled = 0;
  timeout = 0;
  nextPageToken?: string;
  paginatedResult?: PaginatedResult<PlaceModel>;

  constructor(readonly places: Array<PlaceModel> = placeListFactory(5)) {}

  async list(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    location: { long: string; lat: string },
    nextPageToken?: string | undefined,
  ): Promise<PaginatedResult<PlaceModel>> {
    this.nextPageToken = nextPageToken;
    let result: PaginatedResult<PlaceModel> = { items: [] };
    const complete = () => {
      this.listCalled += 1;
      result =
        this.paginatedResult ||
        ({
          items: this.places,
        } as PaginatedResult<PlaceModel>);
    };

    if (this.timeout > 0) {
      setTimeout(() => {
        complete();
      }, this.timeout);
    } else {
      complete();
    }

    return result;
  }

  addTimeout(timeout: number): void {
    this.timeout = timeout;
  }
}
