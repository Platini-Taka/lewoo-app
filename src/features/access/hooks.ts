import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth';

import { accessRepository } from './repository';
import type { Member, NewInvitation } from './types';

export const accessKeys = {
  all: ['access'] as const,
  members: () => [...accessKeys.all, 'members'] as const,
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
