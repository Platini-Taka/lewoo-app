import { z } from 'zod';

import { nextMockId, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';
import { maskCameroonPhone } from '@/shared/lib/phone';

import type { AccessRepository } from './repository';
import { ROLE_RIGHTS } from './rights';
import { locationViewSchema, memberSchema, newInvitationSchema } from './schemas';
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
        });
        db.members = [...db.members, created];
        return created;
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
