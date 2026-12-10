import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { alertsRepository } from './repository';
import type { Alert, AlertFilter, SosAlert } from './types';

export const alertKeys = {
  all: ['alerts'] as const,
  list: (filter: AlertFilter) => [...alertKeys.all, filter] as const,
};

/** SOS must surface fast: alerts are polled every 15 s (push notifications will replace this). */
const ALERTS_REFRESH_MS = 15_000;

export function useAlerts(filter: AlertFilter = {}) {
  return useQuery({
    queryKey: alertKeys.list(filter),
    queryFn: () => alertsRepository.getAlerts(filter),
    refetchInterval: ALERTS_REFRESH_MS,
  });
}

/** Unread alerts, for the tab badge and the bell dot. */
export function useUnreadAlertCount(): number {
  const { data } = useAlerts();
  return data?.filter((alert) => !alert.read).length ?? 0;
}

/** The SOS nobody has taken charge of yet, if any (full-screen red alert). */
export function useActiveSos(): SosAlert | undefined {
  const { data } = useAlerts();
  return data?.find((alert): alert is SosAlert => alert.type === 'sos' && alert.handledBy === null);
}

function useAlertMutation<TInput>(mutationFn: (input: TInput) => Promise<Alert | void>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: alertKeys.all }),
  });
}

export function useMarkAlertRead() {
  return useAlertMutation((alertId: string) => alertsRepository.markAlertRead(alertId));
}

export function useMarkAllAlertsRead() {
  return useAlertMutation((watchId: string | undefined) => alertsRepository.markAllAlertsRead(watchId));
}

export function useHandleAlert() {
  return useAlertMutation((alertId: string) => alertsRepository.handleAlert(alertId));
}
