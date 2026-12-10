import type { z } from 'zod';

import type { memberRightsSchema, memberSchema, newInvitationSchema, roleSchema } from './schemas';

export type Member = z.infer<typeof memberSchema>;
export type MemberRole = z.infer<typeof roleSchema>;
export type MemberRights = z.infer<typeof memberRightsSchema>;
export type NewInvitation = z.infer<typeof newInvitationSchema>;
