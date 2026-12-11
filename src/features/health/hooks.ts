import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { healthRepository } from './repository';
import type { HealthAlertSettings } from './types';

export const healthKeys = {
  all: ['health'] as const,
  consent: (watchId: string) => [...healthKeys.all, 'consent', watchId] as const,
  alerts: (watchId: string) => [...healthKeys.all, 'alerts', watchId] as const,
  policy: () => [...healthKeys.all, 'policy'] as const,
  snapshot: (watchId: string) => [...healthKeys.all, 'snapshot', watchId] as const,
};

/** Latest measures of a child (null without consent). */
export function useHealthSnapshot(watchId: string | undefined) {
  return useQuery({
    queryKey: healthKeys.snapshot(watchId ?? 'none'),
    queryFn: watchId ? () => healthRepository.getSnapshot(watchId) : skipToken,
  });
}

export function useHealthConsent(watchId: string | undefined) {
  return useQuery({
    queryKey: healthKeys.consent(watchId ?? 'none'),
    queryFn: watchId ? () => healthRepository.getConsent(watchId) : skipToken,
  });
}

export function useSetHealthConsent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ watchId, granted }: { watchId: string; granted: boolean }) => healthRepository.setConsent(watchId, granted),
    onSuccess: (consent) => {
      queryClient.setQueryData(healthKeys.consent(consent.watchId), consent);
      void queryClient.invalidateQueries({ queryKey: healthKeys.snapshot(consent.watchId) });
    },
  });
}

export function useHealthAlertSettings(watchId: string | undefined) {
  return useQuery({
    queryKey: healthKeys.alerts(watchId ?? 'none'),
    queryFn: watchId ? () => healthRepository.getAlertSettings(watchId) : skipToken,
  });
}

export function useSaveHealthAlertSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (settings: HealthAlertSettings) => healthRepository.saveAlertSettings(settings),
    onSuccess: (settings) => queryClient.setQueryData(healthKeys.alerts(settings.watchId), settings),
  });
}

export function useHealthDataPolicy() {
  return useQuery({ queryKey: healthKeys.policy(), queryFn: () => healthRepository.getDataPolicy() });
}
