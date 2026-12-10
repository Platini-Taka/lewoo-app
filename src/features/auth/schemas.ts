import { z } from 'zod';

import { idSchema, maskedPhoneSchema } from '@/shared/lib/schemas';

export const sessionSchema = z.object({
  userId: idSchema,
  name: z.string().min(1),
  phoneMasked: maskedPhoneSchema,
});

/** 9 digits after +237 (Cameroon mobile). */
const nationalPhoneSchema = z.string().regex(/^6\d{8}$/, 'Cameroon mobile number expected');

export const signInSchema = z.object({
  phone: nationalPhoneSchema,
  password: z.string().min(8),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2).max(40),
  phone: nationalPhoneSchema,
  email: z.email().optional(),
  password: z.string().min(8),
  acceptedTerms: z.literal(true),
});

export const verifyCodeSchema = z.object({
  phone: nationalPhoneSchema,
  code: z.string().regex(/^\d{6}$/, '6 digits expected'),
});

/** Returned when an SMS code was sent. */
export const codeChallengeSchema = z.object({
  phoneMasked: maskedPhoneSchema,
  codeLength: z.number().int().positive(),
  /** Seconds before "resend code" is allowed. */
  resendAfterS: z.number().int().nonnegative(),
});
