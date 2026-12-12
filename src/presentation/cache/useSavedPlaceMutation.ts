import { useMutation, useQueryClient } from '@tanstack/react-query';
import { invalidateAfterSavedPlaceChange } from './invalidateSavedPlaces';

export type SavedPlaceVariables = {
  placeId?: string;
};

const useSavedPlaceMutation = <TVariables extends SavedPlaceVariables>(
  mutationFn: (variables: TVariables) => Promise<unknown>,
) => {
  const queryClient = useQueryClient();

  return useMutation({
    retry: false,
    mutationFn,
    onSuccess: (_result, variables) => {
      void (async () => {
        try {
          await invalidateAfterSavedPlaceChange(queryClient, variables.placeId);
        } catch {
          return undefined;
        }
      })();
    },
  });
};

export default useSavedPlaceMutation;
