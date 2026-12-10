import { createMockAuthRepository } from './repository.mock';
import type { CodeChallenge, Session, SignInInput, SignUpInput, VerifyCodeInput } from './types';

export interface AuthRepository {
  getSession(): Promise<Session | null>;
  signIn(input: SignInInput): Promise<Session>;
  /** Creates the account and sends an SMS code. */
  signUp(input: SignUpInput): Promise<CodeChallenge>;
  /** Fails with invalid_code. */
  verifyCode(input: VerifyCodeInput): Promise<Session>;
  /** Sends a reset code by SMS. Never says whether the number has an account. */
  requestPasswordReset(phone: string): Promise<CodeChallenge>;
  signOut(): Promise<void>;
}

export const authRepository: AuthRepository = createMockAuthRepository();
