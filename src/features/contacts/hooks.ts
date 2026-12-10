import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contactsRepository } from './repository';
import type { NewContact } from './types';

export const contactKeys = {
  all: ['contacts'] as const,
  list: (watchId: string) => [...contactKeys.all, watchId] as const,
};

export function useContacts(watchId: string | undefined) {
  return useQuery({
    queryKey: contactKeys.list(watchId ?? 'none'),
    queryFn: watchId ? () => contactsRepository.getContacts(watchId) : skipToken,
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewContact) => contactsRepository.createContact(input),
    onSuccess: (contact) => queryClient.invalidateQueries({ queryKey: contactKeys.list(contact.watchId) }),
  });
}

