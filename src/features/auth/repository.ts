import { createMockAuthRepository } from './repository.mock';
import type { AuthResult, CodeChallenge, Session, SignInInput, SignUpInput, VerifyCodeInput } from './types';

export interface AuthRepository {
  getSession(): Promise<Session | null>;
  /** Fails with invalid_credentials. */
  signIn(input: SignInInput): Promise<AuthResult>;
  /** Creates the account and sends an SMS code. */
  signUp(input: SignUpInput): Promise<CodeChallenge>;
  /** Sends a new SMS code to the same number. */
  resendCode(phone: string): Promise<CodeChallenge>;
  /** Fails with invalid_code. */
  verifyCode(input: VerifyCodeInput): Promise<AuthResult>;
  /** Sends a reset code by SMS. Never says whether the number has an account. */
  requestPasswordReset(phone: string): Promise<CodeChallenge>;
  signOut(): Promise<void>;
  /** Deletes the account and its data for good. */
  deleteAccount(): Promise<void>;
}

export const authRepository: AuthRepository = createMockAuthRepository();
