import { MEMBER_MOM_ID, nextMockId, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';
import { DEV_SMS_CODE } from '@/shared/config/dev';
import { maskCameroonPhone } from '@/shared/lib/phone';

import type { AuthRepository } from './repository';
import {
  authResultSchema,
  codeChallengeSchema,
  nationalPhoneSchema,
  paymentFormSchema,
  pendingPaymentSchema,
  resetPasswordSchema,
  sessionSchema,
  signInSchema,
  signUpSchema,
  verifyCodeSchema,
} from './schemas';
import type { AuthResult, CodeChallenge } from './types';

/**
 * Simulated auth. No SMS is sent, no credential is stored.
 * - Sign-in: any well-formed identifier and password are accepted.
 * - SMS code: only DEV_SMS_CODE (shared/config/dev.ts), development builds only. Any other code fails.
 */
const CODE_LENGTH = 6;
const RESEND_AFTER_S = 30;
/** Masked number shown when signing in with an e-mail (the account's phone). */
const ACCOUNT_PHONE_MASKED = '+237 6•• •• 41 12';

function challenge(phone: string): CodeChallenge {
  return codeChallengeSchema.parse({
    phoneMasked: maskCameroonPhone(phone),
    codeLength: CODE_LENGTH,
    resendAfterS: RESEND_AFTER_S,
  });
}

function simulatedToken(): string {
  return `sim_${nextMockId('token')}_${Math.random().toString(36).slice(2, 10)}`;
}

export function createMockAuthRepository(): AuthRepository {
  let pendingName = 'Aïcha';

  return {
    getSession: () => simulate((db) => (db.session ? sessionSchema.parse(db.session) : null)),

    signIn: (input) =>
      simulate((db): AuthResult => {
        const result = signInSchema.safeParse(input);
        if (!result.success) throw new AppError('invalid_credentials', 'Invalid identifier or password');
        const phone = result.data.identifier.replace(/\s/g, '');
        const session = sessionSchema.parse({
          userId: MEMBER_MOM_ID,
          name: 'Aïcha',
          phoneMasked: /^6\d{8}$/.test(phone) ? maskCameroonPhone(phone) : ACCOUNT_PHONE_MASKED,
        });
        db.session = session;
        return authResultSchema.parse({ session, accessToken: simulatedToken() });
      }),

    signUp: (input) =>
      simulate(() => {
        const data = signUpSchema.parse(input);
        pendingName = data.name;
        return challenge(data.phone);
      }),

    resendCode: (phone) => simulate(() => challenge(nationalPhoneSchema.parse(phone))),

    verifyCode: (input) =>
      simulate((db): AuthResult => {
        const data = verifyCodeSchema.parse(input);
        if (DEV_SMS_CODE === null || data.code !== DEV_SMS_CODE) {
          throw new AppError('invalid_code', 'Wrong verification code');
        }
        const session = sessionSchema.parse({
          userId: MEMBER_MOM_ID,
          name: pendingName,
          phoneMasked: maskCameroonPhone(data.phone),
        });
        db.session = session;
        return authResultSchema.parse({ session, accessToken: simulatedToken() });
      }),

    requestPasswordReset: (phone) => simulate(() => challenge(nationalPhoneSchema.parse(phone))),

    resetPassword: (input) =>
      simulate(() => {
        const data = resetPasswordSchema.parse(input);
        if (DEV_SMS_CODE === null || data.code !== DEV_SMS_CODE) {
          throw new AppError('invalid_code', 'Wrong verification code');
        }
        // Simulated: the password is checked, then dropped. It is never stored.
      }),

    signOut: () =>
      simulate((db) => {
        db.session = null;
      }),

    startPlusPayment: (request) =>
      simulate((db) => {
        const data = paymentFormSchema.parse(request);
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        // Simulated: no payment provider is called, no money moves.
        return pendingPaymentSchema.parse({
          reference: nextMockId('pay'),
          method: data.method,
          phoneMasked: data.method === 'card' ? null : maskCameroonPhone(data.phone),
        });
      }),

    confirmPlusPayment: (reference) =>
      simulate((db) => {
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        if (!reference) throw new AppError('invalid_input', 'Unknown payment');
        db.session = { ...db.session, plan: 'plus' };
        return sessionSchema.parse(db.session);
      }),

    cancelPlus: () =>
      simulate((db) => {
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        db.session = { ...db.session, plan: 'free' };
        return sessionSchema.parse(db.session);
      }),

    deleteAccount: () =>
      simulate((db) => {
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        // Simulated: nothing real is deleted, the dataset comes back with the next scenario.
        db.session = null;
      }),
  };
}
