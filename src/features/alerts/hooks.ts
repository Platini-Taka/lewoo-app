import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, useSegments } from 'expo-router';
import { useEffect, useRef } from 'react';

import { useAuthStatus } from '@/features/auth';

import { alertsRepository } from './repository';
import type { Alert, AlertFilter, SosAlert } from './types';

export const alertKeys = {
  all: ['alerts'] as const,
  list: (filter: AlertFilter) => [...alertKeys.all, filter] as const,
};

/** SOS must surface fast: alerts are polled every 15 s (push notifications will replace this). */
const ALERTS_REFRESH_MS = 15_000;

export function useAlerts(filter: AlertFilter = {}, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: alertKeys.list(filter),
    queryFn: () => alertsRepository.getAlerts(filter),
    refetchInterval: ALERTS_REFRESH_MS,
    enabled,
  });
}

/** One alert, from the alert list (kept fresh by its polling). `alert` is undefined if it does not exist. */
export function useAlert(alertId: string | undefined) {
  const query = useAlerts();
  return { ...query, alert: query.data?.find((item) => item.id === alertId) };
}

/** Unread alerts, for the tab badge and the bell dot. */
export function useUnreadAlertCount(): number {
  const { data } = useAlerts();
  return data?.filter((alert) => !alert.read).length ?? 0;
}

/** The SOS nobody has taken charge of yet, if any (full-screen red alert). */
export function useActiveSos({ enabled = true }: { enabled?: boolean } = {}): SosAlert | undefined {
  const { data } = useAlerts({}, { enabled });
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

/** Routes where the SOS screen must not cover the user (signing in, developer tools, already open). */
const NO_SOS_OVER = new Set(['(auth)', '(onboarding)', 'dev', 'catalog', 'sos']);

/**
 * Opens the full-screen SOS once for each new SOS nobody has handled (app start, polling,
 * "sos" scenario). Push notifications will open the same route: lewoo://sos/<alertId>.
 */
export function useOpenActiveSos(): void {
  const status = useAuthStatus();
  const sos = useActiveSos({ enabled: status === 'signedIn' });
  const segments = useSegments();
  const shown = useRef(new Set<string>());
  // No route yet (start-up redirect in progress) also waits.
  const blocked = segments[0] == null || NO_SOS_OVER.has(segments[0]);

  useEffect(() => {
    if (!sos || blocked || shown.current.has(sos.id)) return;
    shown.current.add(sos.id);
    router.push({ pathname: '/sos/[alertId]', params: { alertId: sos.id } });
  }, [sos, blocked]);
}
