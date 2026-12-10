import { z } from 'zod';

import { findOrThrow, nextMockId, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';
import { maskCameroonPhone } from '@/shared/lib/phone';

import type { AccessRepository } from './repository';
import { ROLE_RIGHTS } from './rights';
import { invitationSchema, locationViewSchema, memberSchema, newInvitationSchema } from './schemas';
import type { MemberRole } from './types';

const ROLE_ORDER: Record<MemberRole, number> = { admin: 0, parent: 1, viewer: 2 };

export function createMockAccessRepository(): AccessRepository {
  return {
    getMembers: () =>
      simulate((db) =>
        z.array(memberSchema).parse([...db.members].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role])),
      ),

    inviteMember: (input) =>
      simulate((db) => {
        const data = newInvitationSchema.parse(input);
        const inviter = db.members.find((member) => member.id === db.session?.userId);
        if (!inviter?.rights.manageMembers) throw new AppError('unauthorized', 'Only an admin can invite');
        const phoneMasked = maskCameroonPhone(data.phone);
        if (db.members.some((member) => member.phoneMasked === phoneMasked)) {
          throw new AppError('invalid_input', 'Already a member');
        }
        const created = memberSchema.parse({
          id: nextMockId('member'),
          name: data.name,
          initial: Array.from(data.name.trim())[0]?.toLocaleUpperCase() ?? '?',
          role: data.role,
          rights: ROLE_RIGHTS[data.role],
          phoneMasked,
          status: 'invited',
          watchIds: data.watchIds,
        });
        db.members = [...db.members, created];
        return created;
      }),

    removeMember: (memberId) =>
      simulate((db) => {
        const me = db.members.find((member) => member.id === db.session?.userId);
        if (!me?.rights.manageMembers) throw new AppError('unauthorized', 'Only an admin can remove access');
        const target = db.members.find((member) => member.id === memberId);
        if (!target) throw new AppError('not_found', 'Unknown member');
        if (target.id === me.id || target.role === 'admin') throw new AppError('invalid_input', 'The admin cannot be removed');
        db.members = db.members.filter((member) => member.id !== memberId);
      }),

    transferAdmin: (memberId) =>
      simulate((db) => {
        const me = db.members.find((member) => member.id === db.session?.userId);
        if (!me || me.role !== 'admin') throw new AppError('unauthorized', 'Only the admin can transfer the role');
        const target = db.members.find((member) => member.id === memberId);
        if (!target) throw new AppError('not_found', 'Unknown member');
        if (target.status !== 'active' || target.id === me.id) throw new AppError('invalid_input', 'Choose an active adult');
        db.members = db.members.map((member) => {
          if (member.id === target.id) return { ...member, role: 'admin', rights: ROLE_RIGHTS.admin };
          if (member.id === me.id) return { ...member, role: 'parent', rights: ROLE_RIGHTS.parent };
          return member;
        });
        return z.array(memberSchema).parse(db.members);
      }),

    getInvitation: (token) =>
      simulate((db) =>
        invitationSchema.parse(findOrThrow(db.invitations, (invitation) => invitation.token === token, 'Invitation')),
      ),

    respondToInvitation: (token, accept) =>
      simulate((db) => {
        const invitation = findOrThrow(db.invitations, (item) => item.token === token, 'Invitation');
        if (invitation.status !== 'pending') throw new AppError('invalid_input', 'Invitation already answered');
        const updated = { ...invitation, status: accept ? ('accepted' as const) : ('declined' as const) };
        db.invitations = db.invitations.map((item) => (item.token === token ? updated : item));
        return invitationSchema.parse(updated);
      }),

    getLocationViews: () =>
      simulate((db) =>
        z.array(locationViewSchema).parse([...db.locationViews].sort((a, b) => Date.parse(b.viewedAt) - Date.parse(a.viewedAt))),
      ),

    requestDataExport: () =>
      simulate((db) => {
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        // Simulated: no file is built, no SMS is sent.
        return { requestedAt: new Date().toISOString() };
      }),
  };
}
