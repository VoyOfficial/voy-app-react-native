import { QueryClient } from '@tanstack/react-query';
import { placeQueryKeys } from './placeQueryKeys';

export const invalidateAfterSavedPlaceChange = async (
  queryClient: QueryClient,
  placeId?: string,
): Promise<void> => {
  const detailKey = placeId
    ? placeQueryKeys.detail(placeId)
    : placeQueryKeys.details();

  await Promise.all([
    queryClient.invalidateQueries({ queryKey: placeQueryKeys.places() }),
    queryClient.invalidateQueries({
      queryKey: placeQueryKeys.recommendations(),
    }),
    queryClient.invalidateQueries({ queryKey: placeQueryKeys.searches() }),
    queryClient.invalidateQueries({ queryKey: detailKey }),
  ]);
};
