import { z } from 'zod';

import { idSchema, isoDateTimeSchema, maskedPhoneSchema } from '@/shared/lib/schemas';

export const roleSchema = z.enum(['admin', 'parent', 'viewer']);

export const memberRightsSchema = z.object({
  viewLocation: z.boolean(),
  /** "sos_only": the member is only told about SOS alerts. */
  receiveAlerts: z.enum(['all', 'sos_only']),
  sendMessages: z.boolean(),
  manageContacts: z.boolean(),
  manageGeofences: z.boolean(),
  manageWatch: z.boolean(),
  manageMembers: z.boolean(),
});

export const memberSchema = z.object({
  id: idSchema,
  /** How the family calls this adult ("Maman"). */
  name: z.string().min(1),
  initial: z.string().length(1),
  role: roleSchema,
  rights: memberRightsSchema,
  phoneMasked: maskedPhoneSchema,
  /** "invited": invitation sent, not accepted yet. */
  status: z.enum(['active', 'invited']),
  /** Children this adult follows; absent: all of them. */
  watchIds: z.array(idSchema).optional(),
});

/** Privacy log: an adult looked at a child's position. */
export const locationViewSchema = z.object({
  id: idSchema,
  memberId: idSchema,
  memberName: z.string().min(1),
  childName: z.string().min(1),
  viewedAt: isoDateTimeSchema,
});

export const newInvitationSchema = z.object({
  name: z.string().trim().min(1).max(20),
  phone: z.string().regex(/^6\d{8}$/, 'Cameroon mobile number expected'),
  role: z.enum(['parent', 'viewer']),
  /** Children (watches) the adult may follow. */
  watchIds: z.array(idSchema).min(1),
});

/** Invite form (settings/invite). */
export const inviteFormSchema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(20, 'validation.childNameTooLong'),
  phone: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^6\d{8}$/, 'validation.phoneInvalid')),
  role: z.enum(['parent', 'viewer']),
  watchIds: z.array(idSchema).min(1, 'validation.childRequired'),
});

/** Invitation as the invited adult sees it (deep link lewoo://invitation/<token>). */
export const invitationSchema = z.object({
  token: z.string().min(1),
  inviterName: z.string().min(1),
  childNames: z.array(z.string().min(1)).min(1),
  role: z.enum(['parent', 'viewer']),
  status: z.enum(['pending', 'accepted', 'declined']),
});
