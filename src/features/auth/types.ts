import type { z } from 'zod';

import type {
  authResultSchema,
  codeChallengeSchema,
  codeFormSchema,
  paymentFormSchema,
  pendingPaymentSchema,
  resetPasswordFormSchema,
  resetPasswordSchema,
  resetPhoneFormSchema,
  sessionSchema,
  signInSchema,
  signUpSchema,
  verifyCodeSchema,
} from './schemas';

export type Session = z.infer<typeof sessionSchema>;
export type AuthResult = z.infer<typeof authResultSchema>;
/** Form values (before Zod transforms). */
export type SignInInput = z.input<typeof signInSchema>;
export type SignUpInput = z.input<typeof signUpSchema>;
export type VerifyCodeInput = z.input<typeof verifyCodeSchema>;
export type CodeFormInput = z.input<typeof codeFormSchema>;
export type ResetPhoneFormInput = z.input<typeof resetPhoneFormSchema>;
export type ResetPasswordFormInput = z.input<typeof resetPasswordFormSchema>;
export type ResetPasswordInput = z.input<typeof resetPasswordSchema>;
export type CodeChallenge = z.infer<typeof codeChallengeSchema>;

export type AuthStatus = 'signedOut' | 'onboarding' | 'signedIn';

export type { PendingVerification } from './sessionStore';
export type PaymentFormInput = z.input<typeof paymentFormSchema>;
export type PaymentRequest = z.output<typeof paymentFormSchema>;
export type PendingPayment = z.infer<typeof pendingPaymentSchema>;
