/**
 * Development-only simulation values. In a production build __DEV__ is false: they are null,
 * and the minifier drops the literals from the bundle.
 */

/** The only SMS code accepted by the simulated sign-up and password reset. */
export const DEV_SMS_CODE: string | null = __DEV__ ? '123456' : null;
