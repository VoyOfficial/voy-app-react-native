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
    mutationFn: async (variables: TVariables) => {
      const result = await mutationFn(variables);
      await invalidateAfterSavedPlaceChange(queryClient, variables.placeId);
      return result;
    },
  });
};

export default useSavedPlaceMutation;
