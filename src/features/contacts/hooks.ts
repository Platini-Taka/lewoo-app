import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { contactsRepository } from './repository';
import type { NewContact, SosOrder } from './types';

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

/** The SOS numbers, in call order (subset of useContacts, no extra request). */
export function useSosContacts(watchId: string | undefined) {
  const query = useContacts(watchId);
  return { ...query, data: query.data?.filter((contact) => contact.sosOrder !== null) };
}

export function useCreateContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewContact) => contactsRepository.createContact(input),
    onSuccess: (contact) => queryClient.invalidateQueries({ queryKey: contactKeys.list(contact.watchId) }),
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contactId: string) => contactsRepository.deleteContact(contactId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contactKeys.all }),
  });
}

export function useSetSosOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ contactId, order }: { contactId: string; order: SosOrder | null }) =>
      contactsRepository.setSosOrder(contactId, order),
    onSuccess: (contact) => queryClient.invalidateQueries({ queryKey: contactKeys.list(contact.watchId) }),
  });
}
