import type { z } from 'zod';

import type { codeChallengeSchema, sessionSchema, signInSchema, signUpSchema, verifyCodeSchema } from './schemas';

export type Session = z.infer<typeof sessionSchema>;
export type SignInInput = z.infer<typeof signInSchema>;
export type SignUpInput = z.infer<typeof signUpSchema>;
export type VerifyCodeInput = z.infer<typeof verifyCodeSchema>;
export type CodeChallenge = z.infer<typeof codeChallengeSchema>;
