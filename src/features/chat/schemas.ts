import { z } from 'zod';

import { idSchema, isoDateTimeSchema } from '@/shared/lib/schemas';

const messageBase = z.object({
  id: idSchema,
  watchId: idSchema,
  /** Sent by the child (watch) or by an adult (app). */
  from: z.enum(['child', 'adult']),
  /** Member id when sent by an adult, null when sent by the child. */
  authorId: idSchema.nullable(),
  authorName: z.string().min(1),
  sentAt: isoDateTimeSchema,
  /** "listened" is for voice messages, "read" for text. */
  status: z.enum(['sent', 'delivered', 'read', 'listened']),
});

export const messageSchema = z.discriminatedUnion('kind', [
  messageBase.extend({ kind: z.literal('voice'), durationS: z.number().int().positive() }),
  messageBase.extend({ kind: z.literal('text'), text: z.string().trim().min(1) }),
]);

export const newTextMessageSchema = z.object({
  watchId: idSchema,
  /** Max length: watch.capabilities.textMaxChars (checked in rules.ts). */
  text: z.string().trim().min(1),
});
