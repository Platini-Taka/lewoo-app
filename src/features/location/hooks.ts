import { skipToken, useQuery } from '@tanstack/react-query';

import { locationRepository } from './repository';

export const locationKeys = {
  all: ['location'] as const,
  last: (watchId: string) => [...locationKeys.all, 'last', watchId] as const,
  trip: (watchId: string) => [...locationKeys.all, 'trip', watchId] as const,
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

export function useTrip(watchId: string | undefined) {
  return useQuery({
    queryKey: locationKeys.trip(watchId ?? 'none'),
    queryFn: watchId ? () => locationRepository.getTrip(watchId) : skipToken,
  });
}
