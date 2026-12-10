import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/features/auth';

import { accessRepository } from './repository';
import type { Member, NewInvitation } from './types';

export const accessKeys = {
  all: ['access'] as const,
  members: () => [...accessKeys.all, 'members'] as const,
  locationViews: () => [...accessKeys.all, 'locationViews'] as const,
  invitation: (token: string) => [...accessKeys.all, 'invitation', token] as const,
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

export function useRemoveMember() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => accessRepository.removeMember(memberId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: accessKeys.members() }),
  });
}

export function useTransferAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => accessRepository.transferAdmin(memberId),
    onSuccess: (members) => queryClient.setQueryData(accessKeys.members(), members),
  });
}

/** Invitation opened from its link (deep link lewoo://invitation/<token>). */
export function useInvitation(token: string | undefined) {
  return useQuery({
    queryKey: accessKeys.invitation(token ?? 'none'),
    queryFn: token ? () => accessRepository.getInvitation(token) : skipToken,
  });
}

export function useRespondToInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ token, accept }: { token: string; accept: boolean }) => accessRepository.respondToInvitation(token, accept),
    onSuccess: (invitation) => queryClient.setQueryData(accessKeys.invitation(invitation.token), invitation),
  });
}
