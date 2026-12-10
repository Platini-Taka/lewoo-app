import { z } from 'zod';

import { idSchema, maskedPhoneSchema } from '@/shared/lib/schemas';

/** Position in the SOS call order. The watch calls 1, then 2, then 3. */
export const sosOrderSchema = z.union([z.literal(1), z.literal(2), z.literal(3)]);

export const contactSchema = z.object({
  id: idSchema,
  watchId: idSchema,
  name: z.string().trim().min(1).max(20),
  phoneMasked: maskedPhoneSchema,
  /** Whether the child can call this contact from the watch. */
  canCall: z.boolean(),
  sosOrder: sosOrderSchema.nullable(),
});

/** New-contact form. */
export const contactFormSchema = z.object({
  name: z.string().trim().min(1, 'validation.required').max(20, 'validation.contactNameTooLong'),
  phone: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^6\d{8}$/, 'validation.phoneInvalid')),
  canCall: z.boolean(),
  isSos: z.boolean(),
});

/** Form input: the full number is typed once, sent to the watch, then only shown masked. */
export const newContactSchema = z.object({
  watchId: idSchema,
  name: z.string().trim().min(1).max(20),
  /** 9 digits after +237. */
  phone: z.string().regex(/^6\d{8}$/, 'Cameroon mobile number expected'),
  canCall: z.boolean(),
  sosOrder: sosOrderSchema.nullable(),
  /** All SOS slots taken: this contact gives its slot (`sosOrder`) to the new one and stays in the phone book. */
  replacesSosContactId: idSchema.nullable().optional(),
});
