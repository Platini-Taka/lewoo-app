import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAppStore } from '@/store';

import { watchesRepository } from './repository';
import type { NewWatch, ReachMethod, Watch, WatchCommand, WatchReward, WatchSettingsPatch } from './types';

export const watchKeys = {
  all: ['watches'] as const,
  list: () => [...watchKeys.all, 'list'] as const,
  detail: (watchId: string) => [...watchKeys.all, 'detail', watchId] as const,
  activity: (watchId: string) => [...watchKeys.all, 'activity', watchId] as const,
};

export function useWatches({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({ queryKey: watchKeys.list(), queryFn: () => watchesRepository.getWatches(), enabled });
}

export function useWatch(watchId: string | undefined) {
  return useQuery({
    queryKey: watchKeys.detail(watchId ?? 'none'),
    queryFn: watchId ? () => watchesRepository.getWatch(watchId) : skipToken,
  });
}

/**
 * The watch (child) currently shown. Falls back to the first watch when none is
 * selected or the selected one disappeared (scenario switch).
 */
export function useSelectedWatch() {
  const query = useWatches();
  const selectedWatchId = useAppStore((state) => state.selectedWatchId);
  const watches = query.data ?? [];
  const watch: Watch | undefined = watches.find((item) => item.id === selectedWatchId) ?? watches[0];

  return {
    watch,
    watches,
    /** True once loaded with no watch linked: show the "link a watch" empty state. */
    isEmpty: query.isSuccess && watches.length === 0,
    isPending: query.isPending,
    isError: query.isError,
    error: query.error,
    isRefetching: query.isRefetching,
    refetch: query.refetch,
  };
}

export function useSelectWatch(): (watchId: string) => void {
  return useAppStore((state) => state.selectWatch);
}

export function useUpdateWatchSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ watchId, patch }: { watchId: string; patch: WatchSettingsPatch }) =>
      watchesRepository.updateSettings(watchId, patch),
    onSuccess: (watch) => {
      queryClient.setQueryData(watchKeys.detail(watch.id), watch);
      queryClient.setQueryData<Watch[]>(watchKeys.list(), (list) =>
        list?.map((item) => (item.id === watch.id ? watch : item)),
      );
    },
  });
}

export function useWatchCommand() {
  return useMutation({
    mutationFn: ({ watchId, command }: { watchId: string; command: WatchCommand }) =>
      watchesRepository.sendCommand(watchId, command),
  });
}

/** Step 4: pairs a watch from its registration code. */
export function useLinkWatch() {
  return useMutation({ mutationFn: (registrationCode: string) => watchesRepository.linkWatch(registrationCode) });
}

/** Step 5: creates the child profile; the new watch becomes the selected one. */
export function useCreateWatch() {
  const queryClient = useQueryClient();
  const selectWatch = useAppStore((state) => state.selectWatch);
  return useMutation({
    mutationFn: (input: NewWatch) => watchesRepository.createWatch(input),
    onSuccess: (watch) => {
      queryClient.setQueryData<Watch[]>(watchKeys.list(), (list) => [...(list ?? []), watch]);
      queryClient.setQueryData(watchKeys.detail(watch.id), watch);
      selectWatch(watch.id);
      // Position, contacts…: reload what depends on the watch list.
      void queryClient.invalidateQueries({ predicate: (query) => query.queryKey[0] !== watchKeys.all[0] });
    },
  });
}

/** Offline watch: wake-up SMS or voice call to its SIM card (simulated). */
export function useReachOfflineWatch() {
  return useMutation({
    mutationFn: ({ watchId, method }: { watchId: string; method: ReachMethod }) =>
      watchesRepository.reachOfflineWatch(watchId, method),
  });
}

/** Today's activity of a watch (steps, exercise, sleep). */
export function useWatchActivity(watchId: string | undefined) {
  return useQuery({
    queryKey: watchKeys.activity(watchId ?? 'none'),
    queryFn: watchId ? () => watchesRepository.getActivity(watchId) : skipToken,
  });
}

/** Shows a reward on the watch screen (simulated). */
export function useSendReward() {
  return useMutation({
    mutationFn: ({ watchId, reward }: { watchId: string; reward: WatchReward }) =>
      watchesRepository.sendReward(watchId, reward),
  });
}
