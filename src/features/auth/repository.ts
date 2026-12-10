import { createMockAuthRepository } from './repository.mock';
import type {
  AuthResult,
  CodeChallenge,
  PaymentRequest,
  PendingPayment,
  ResetPasswordInput,
  Session,
  SignInInput,
  SignUpInput,
  VerifyCodeInput,
} from './types';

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
  /** Sets a new password with the SMS code. Fails with invalid_code. */
  resetPassword(input: ResetPasswordInput): Promise<void>;
  signOut(): Promise<void>;
  /** Deletes the account and its data for good. */
  deleteAccount(): Promise<void>;
  /** Starts a Lewoo Plus payment; the user approves it on the phone (mobile money PIN). */
  startPlusPayment(request: PaymentRequest): Promise<PendingPayment>;
  /** The provider confirmed the payment: the account moves to Lewoo Plus. */
  confirmPlusPayment(reference: string): Promise<Session>;
  /** Back to the free plan at the end of the period. */
  cancelPlus(): Promise<Session>;
}

export const authRepository: AuthRepository = createMockAuthRepository();
