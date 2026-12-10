import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth';

import { accessRepository } from './repository';
import type { Member, NewInvitation } from './types';

export const accessKeys = {
  all: ['access'] as const,
  members: () => [...accessKeys.all, 'members'] as const,
  locationViews: () => [...accessKeys.all, 'locationViews'] as const,
};

export function useMembers() {
  return useQuery({ queryKey: accessKeys.members(), queryFn: () => accessRepository.getMembers() });
}

/** The signed-in adult, with their role and rights (to hide what they cannot do). */
export function useCurrentMember(): Member | undefined {
  const { data: session } = useSession();
  const { data: members } = useMembers();
  return members?.find((member) => member.id === session?.userId);
}

export function useInviteMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: NewInvitation) => accessRepository.inviteMember(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accessKeys.members() }),
  });
}

/** Privacy log: who looked at the children's position. */
export function useLocationViews() {
  return useQuery({ queryKey: accessKeys.locationViews(), queryFn: () => accessRepository.getLocationViews() });
}

/** "Download my data" (simulated: a link would arrive by SMS). */
export function useRequestDataExport() {
  return useMutation({ mutationFn: () => accessRepository.requestDataExport() });
}
