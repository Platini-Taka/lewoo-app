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

/** Moves an SOS number one place up or down in the call order. */
export function useMoveSosContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contactId, direction }: { contactId: string; direction: 'up' | 'down' }) =>
      contactsRepository.moveSosContact(contactId, direction),
    onSuccess: (contacts) => {
      const watchId = contacts[0]?.watchId;
      if (watchId) queryClient.setQueryData(contactKeys.list(watchId), contacts);
    },
  });
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewContact) => contactsRepository.createContact(input),
    onSuccess: (contact) => queryClient.invalidateQueries({ queryKey: contactKeys.list(contact.watchId) }),
  });
}

