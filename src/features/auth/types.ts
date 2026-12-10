import type { z } from 'zod';

import type {
  authResultSchema,
  codeChallengeSchema,
  codeFormSchema,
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
export type CodeChallenge = z.infer<typeof codeChallengeSchema>;

export type AuthStatus = 'signedOut' | 'onboarding' | 'signedIn';

export type { PendingVerification } from './sessionStore';
