import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { geofencesRepository } from './repository';
import type { NewGeofence } from './types';

export const geofenceKeys = {
  all: ['geofences'] as const,
  list: (watchId: string) => [...geofenceKeys.all, watchId] as const,
};

export function useGeofences(watchId: string | undefined) {
  return useQuery({
    queryKey: geofenceKeys.list(watchId ?? 'none'),
    queryFn: watchId ? () => geofencesRepository.getGeofences(watchId) : skipToken,
  });
}

export function useCreateGeofence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewGeofence) => geofencesRepository.createGeofence(input),
    onSuccess: (zone) => queryClient.invalidateQueries({ queryKey: geofenceKeys.list(zone.watchId) }),
  });
}

export function useDeleteGeofence() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (geofenceId: string) => geofencesRepository.deleteGeofence(geofenceId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: geofenceKeys.all }),
  });
}

export function useSetGeofenceEnabled() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ geofenceId, enabled }: { geofenceId: string; enabled: boolean }) =>
      geofencesRepository.setGeofenceEnabled(geofenceId, enabled),
    onSuccess: (zone) => queryClient.invalidateQueries({ queryKey: geofenceKeys.list(zone.watchId) }),
  });
}
