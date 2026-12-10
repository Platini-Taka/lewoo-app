import { z } from 'zod';

import { idSchema, maskedPhoneSchema } from '@/shared/lib/schemas';

/**
 * Error messages are i18n keys ("validation.required"): forms translate them
 * under each field (see shared/i18n/validation.ts).
 */

export const sessionSchema = z.object({
  userId: idSchema,
  name: z.string().min(1),
  phoneMasked: maskedPhoneSchema,
  /** Subscription of the account (free by default). */
  plan: z.enum(['free', 'plus']).default('free'),
});

/** Returned by sign-in and code verification. The token is the only credential kept on the phone. */
export const authResultSchema = z.object({
  session: sessionSchema,
  accessToken: z.string().min(16),
});

/** 9 digits after +237 (Cameroon mobile), spaces ignored. */
export const nationalPhoneSchema = z
  .string()
  .trim()
  .min(1, 'validation.required')
  .transform((value) => value.replace(/\s/g, ''))
  .pipe(z.string().regex(/^6\d{8}$/, 'validation.phoneInvalid'));

const emailSchema = z.email('validation.emailInvalid');

export const passwordSchema = z.string().min(8, 'validation.passwordTooShort');

export const signInSchema = z.object({
  /** Phone (9 digits) or e-mail. */
  identifier: z
    .string()
    .trim()
    .min(1, 'validation.required')
    .refine(
      (value) => /^6\d{8}$/.test(value.replace(/\s/g, '')) || emailSchema.safeParse(value).success,
      'validation.identifierInvalid',
    ),
  // At sign-in, any non-empty password is checked by the server: no policy hint here.
  password: z.string().min(1, 'validation.required'),
});

export const signUpSchema = z.object({
  name: z.string().trim().min(2, 'validation.nameTooShort').max(40, 'validation.nameTooLong'),
  phone: nationalPhoneSchema,
  email: z.union([z.literal(''), emailSchema]),
  password: passwordSchema,
  acceptedTerms: z.literal(true, 'validation.termsRequired'),
});

export const verifyCodeSchema = z.object({
  phone: nationalPhoneSchema,
  code: z.string().regex(/^\d{6}$/, 'validation.codeIncomplete'),
});

/** Verify-code form: the phone comes from the pending verification. */
export const codeFormSchema = verifyCodeSchema.pick({ code: true });

/** Returned when an SMS code was sent. */
export const codeChallengeSchema = z.object({
  phoneMasked: maskedPhoneSchema,
  codeLength: z.number().int().positive(),
  /** Seconds before "resend code" is allowed. */
  resendAfterS: z.number().int().nonnegative(),
});
