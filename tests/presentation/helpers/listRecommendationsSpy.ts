import { ListRecommendations } from '~/domain/useCases';
import { PaginatedResult, RecommendationModel } from '~/domain/models';
import { recommendationModelFactory } from './recommendationModelFactory';

export class ListRecommendationsSpy implements ListRecommendations {
  listCalled = 0;
  timeout = 0;
  nextPageToken?: string;
  paginatedResult?: PaginatedResult<RecommendationModel>;

  constructor(
    readonly recommendations: Array<RecommendationModel> = [
      recommendationModelFactory(),
    ],
  ) {}

  async list(
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _location?: { long: string; lat: string },
    nextPageToken?: string,
  ): Promise<PaginatedResult<RecommendationModel>> {
    this.nextPageToken = nextPageToken;
    let result: PaginatedResult<RecommendationModel> = { items: [] };
    const complete = () => {
      this.listCalled += 1;
      result =
        this.paginatedResult ||
        ({
          items: this.recommendations,
        } as PaginatedResult<RecommendationModel>);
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
