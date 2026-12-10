import { ONBOARDING_STEPS, type OnboardingStep } from './sessionStore';
import type { AuthStatus } from './types';

export type AuthRedirect =
  | '/welcome'
  | '/health'
  | '/sign-up'
  | '/verify-code'
  | '/prepare-watch'
  | '/link-watch'
  | '/child-profile';

export interface RedirectInput {
  status: AuthStatus;
  step: OnboardingStep | null;
  hasSession: boolean;
  /** undefined while the watch list is loading. */
  hasWatch: boolean | undefined;
  /** expo-router segments, e.g. ['(auth)', 'welcome']. */
  segments: readonly string[];
}

/** Routes reachable whatever the session (developer tools, router internals). */
const ALWAYS_ALLOWED = new Set(['dev', 'catalog', '_sitemap', '+not-found']);
/** Steps of a signed-in user adding a watch. */
const WATCH_STEPS: readonly OnboardingStep[] = ['prepare-watch', 'link-watch', 'child-profile'];
/** Onboarding screens a signed-in user with a watch may open (after the child profile, or from the Health tab). */
const AFTER_WATCH_SCREENS = new Set(['health-consent']);

function stepsUpTo(step: OnboardingStep, from: OnboardingStep): readonly OnboardingStep[] {
  const start = ONBOARDING_STEPS.indexOf(from);
  const end = ONBOARDING_STEPS.indexOf(step);
  return end < start ? [] : ONBOARDING_STEPS.slice(start, end + 1);
}

function isStep(name: string | undefined, steps: readonly OnboardingStep[]): boolean {
  return steps.some((step) => step === name);
}

/**
 * Where the user must be sent, or null to stay on the current route.
 * - invitation links: always shown;
 * - signed out: (auth) screens and the first sign-up step only;
 * - sign-up in progress: the onboarding steps already reached;
 * - signed in without a watch: the watch set-up steps;
 * - signed in with a watch: the app and the watch set-up steps (adding another watch from
 *   "My watches"), never (auth) or the account creation steps again.
 */
export function resolveRedirect({ status, step, hasSession, hasWatch, segments }: RedirectInput): AuthRedirect | null {
  const [group, screen] = segments;
  if (group != null && ALWAYS_ALLOWED.has(group)) return null;
  // An invitation link (lewoo://invitation/<token>) opens whatever the session state.
  if (group === '(auth)' && screen === 'invitation') return null;
  const isLinkError = group === 'watch' && screen === 'link-error';

  if (status === 'signedOut') {
    if (group === '(auth)') return null;
    if (group === '(onboarding)' && screen === 'sign-up') return null;
    return '/welcome';
  }

  if (status === 'onboarding') {
    const reached = step ?? 'sign-up';
    // Once the phone is verified, account creation cannot be replayed: only the watch steps remain.
    const allowed = hasSession ? stepsUpTo(reached, 'prepare-watch') : stepsUpTo(reached, 'sign-up');
    if (group === '(onboarding)' && isStep(screen, allowed)) return null;
    if (group === '(auth)' && !hasSession) return null;
    if (isLinkError && isStep('link-watch', allowed)) return null;
    return `/${reached}`;
  }

  if (hasWatch === undefined) return null;
  if (!hasWatch) {
    if (group === '(onboarding)' && isStep(screen, WATCH_STEPS)) return null;
    if (isLinkError) return null;
    return '/prepare-watch';
  }
  if (group === '(onboarding)' && isStep(screen, WATCH_STEPS)) return null;
  if (group === '(onboarding)' && screen != null && AFTER_WATCH_SCREENS.has(screen)) return null;
  if (group === undefined || group === '(auth)' || group === '(onboarding)') return '/health';
  return null;
}
