import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { chatRepository } from './repository';
import type { NewTextMessage } from './types';

export const chatKeys = {
  all: ['chat'] as const,
  list: (watchId: string) => [...chatKeys.all, watchId] as const,
};

const MESSAGES_REFRESH_MS = 30_000;

export function useMessages(watchId: string | undefined) {
  return useQuery({
    queryKey: chatKeys.list(watchId ?? 'none'),
    queryFn: watchId ? () => chatRepository.getMessages(watchId) : skipToken,
    refetchInterval: MESSAGES_REFRESH_MS,
  });
}

export function useSendTextMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewTextMessage) => chatRepository.sendTextMessage(input),
    onSuccess: (message) => queryClient.invalidateQueries({ queryKey: chatKeys.list(message.watchId) }),
  });
}

export function useMarkVoiceListened() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (messageId: string) => chatRepository.markVoiceListened(messageId),
    onSuccess: (message) => queryClient.invalidateQueries({ queryKey: chatKeys.list(message.watchId) }),
  });
}
