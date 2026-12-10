import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { locationRepository } from './repository';

export const locationKeys = {
  all: ['location'] as const,
  last: (watchId: string) => [...locationKeys.all, 'last', watchId] as const,
  trip: (watchId: string, day: string | undefined) => [...locationKeys.all, 'trip', watchId, day ?? 'latest'] as const,
};

/** Refreshed every minute while the screen is open (the watch reports every 1–60 min). */
const LAST_POSITION_REFRESH_MS = 60_000;

export function useLastPosition(watchId: string | undefined) {
  return useQuery({
    queryKey: locationKeys.last(watchId ?? 'none'),
    queryFn: watchId ? () => locationRepository.getLastPosition(watchId) : skipToken,
    refetchInterval: LAST_POSITION_REFRESH_MS,
  });
}

/** Trip of a local day ("YYYY-MM-DD"); without a day, the most recent one. */
export function useTrip(watchId: string | undefined, day?: string) {
  return useQuery({
    queryKey: locationKeys.trip(watchId ?? 'none', day),
    queryFn: watchId ? () => locationRepository.getTrip(watchId, day) : skipToken,
  });
}

/** Privacy: erases the trip history (asks for confirmation on screen). */
export function useClearLocationHistory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => locationRepository.clearHistory(),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: locationKeys.all }),
  });
}
