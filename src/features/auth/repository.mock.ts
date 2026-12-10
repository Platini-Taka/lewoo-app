import { MEMBER_MOM_ID, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';
import { maskCameroonPhone } from '@/shared/lib/phone';

import type { AuthRepository } from './repository';
import { codeChallengeSchema, sessionSchema, signInSchema, signUpSchema, verifyCodeSchema } from './schemas';
import type { CodeChallenge } from './types';

/**
 * Simulated auth: any well-formed phone and password are accepted, any 6-digit code
 * works except "000000", which simulates a wrong code. No credential is stored.
 */
const WRONG_CODE = '000000';
const CODE_LENGTH = 6;
const RESEND_AFTER_S = 30;

function challenge(phone: string): CodeChallenge {
  return codeChallengeSchema.parse({
    phoneMasked: maskCameroonPhone(phone),
    codeLength: CODE_LENGTH,
    resendAfterS: RESEND_AFTER_S,
  });
}

export function createMockAuthRepository(): AuthRepository {
  let pendingName = 'Aïcha';

  return {
    getSession: () => simulate((db) => (db.session ? sessionSchema.parse(db.session) : null)),

    signIn: (input) =>
      simulate((db) => {
        const result = signInSchema.safeParse(input);
        if (!result.success) throw new AppError('invalid_credentials', 'Invalid phone or password');
        db.session = sessionSchema.parse({
          userId: MEMBER_MOM_ID,
          name: 'Aïcha',
          phoneMasked: maskCameroonPhone(result.data.phone),
        });
        return db.session;
      }),

    signUp: (input) =>
      simulate(() => {
        const data = signUpSchema.parse(input);
        pendingName = data.name;
        return challenge(data.phone);
      }),

    verifyCode: (input) =>
      simulate((db) => {
        const data = verifyCodeSchema.parse(input);
        if (data.code === WRONG_CODE) throw new AppError('invalid_code', 'Wrong verification code');
        db.session = sessionSchema.parse({
          userId: MEMBER_MOM_ID,
          name: pendingName,
          phoneMasked: maskCameroonPhone(data.phone),
        });
        return db.session;
      }),

    requestPasswordReset: (phone) => simulate(() => challenge(phone)),

    signOut: () =>
      simulate((db) => {
        db.session = null;
      }),
  };
}
