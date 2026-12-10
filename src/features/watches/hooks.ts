import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAppStore } from '@/store';

import { watchesRepository } from './repository';
import type { Watch, WatchCommand, WatchSettingsPatch } from './types';

export const watchKeys = {
  all: ['watches'] as const,
  list: () => [...watchKeys.all, 'list'] as const,
  detail: (watchId: string) => [...watchKeys.all, 'detail', watchId] as const,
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
