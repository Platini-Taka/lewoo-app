import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { cleanup, screen, waitFor } from '@testing-library/react-native';
import type { ComponentType } from 'react';

import { setMockScenario } from '@/mocks/testing';
import type { ScenarioName } from '@/store';

import { renderWithProviders } from './renderWithProviders';

// Every route of src/app rendered in every simulated scenario: no crash, no blank screen,
// and the loading state always ends (on data, an empty state or an error state).

let mockParams: Record<string, string> = {};

jest.mock('expo-router', () => {
  const navigate = () => undefined;
  return {
    router: { push: navigate, replace: navigate, navigate, back: navigate, canGoBack: () => true },
    useLocalSearchParams: () => mockParams,
    Redirect: () => null,
  };
});

type Route = { path: string; load: () => { default: ComponentType }; params?: Record<string, string> };

/* eslint-disable @typescript-eslint/no-require-imports -- lazy route loading after jest.mock */
const ROUTES: Route[] = [
  { path: '/welcome', load: () => require('@/app/(auth)/welcome') },
  { path: '/sign-in', load: () => require('@/app/(auth)/sign-in') },
  { path: '/forgot-password', load: () => require('@/app/(auth)/forgot-password') },
  { path: '/invitation/[token]', load: () => require('@/app/(auth)/invitation/[token]'), params: { token: 'demo-invitation' } },
  { path: '/sign-up', load: () => require('@/app/(onboarding)/sign-up') },
  { path: '/verify-code', load: () => require('@/app/(onboarding)/verify-code') },
  { path: '/prepare-watch', load: () => require('@/app/(onboarding)/prepare-watch') },
  { path: '/link-watch', load: () => require('@/app/(onboarding)/link-watch') },
  { path: '/child-profile', load: () => require('@/app/(onboarding)/child-profile') },
  { path: '/health-consent', load: () => require('@/app/(onboarding)/health-consent') },
  { path: '/health', load: () => require('@/app/(tabs)/health/index') },
  { path: '/health/alerts', load: () => require('@/app/(tabs)/health/alerts') },
  { path: '/position', load: () => require('@/app/(tabs)/position/index') },
  { path: '/position/history', load: () => require('@/app/(tabs)/position/history') },
  { path: '/position/zones', load: () => require('@/app/(tabs)/position/zones') },
  { path: '/contacts', load: () => require('@/app/(tabs)/contacts') },
  { path: '/messages', load: () => require('@/app/(tabs)/messages') },
  { path: '/watch', load: () => require('@/app/(tabs)/watch') },
  { path: '/notifications', load: () => require('@/app/notifications') },
  { path: '/call', load: () => require('@/app/call') },
  { path: '/sos/[alertId]', load: () => require('@/app/sos/[alertId]'), params: { alertId: 'alert-nathan-sos' } },
  { path: '/settings', load: () => require('@/app/settings/index') },
  { path: '/settings/notifications', load: () => require('@/app/settings/notifications') },
  { path: '/settings/privacy', load: () => require('@/app/settings/privacy') },
  { path: '/settings/security', load: () => require('@/app/settings/security') },
  { path: '/settings/subscription', load: () => require('@/app/settings/subscription') },
  { path: '/settings/invite', load: () => require('@/app/settings/invite') },
  { path: '/settings/access', load: () => require('@/app/settings/access') },
  { path: '/settings/help', load: () => require('@/app/settings/help/index') },
  { path: '/settings/help/[topic]', load: () => require('@/app/settings/help/[topic]'), params: { topic: 'inaccurate' } },
  { path: '/watch/new-geofence', load: () => require('@/app/watch/new-geofence') },
  { path: '/watch/new-contact', load: () => require('@/app/watch/new-contact') },
  { path: '/watch/offline', load: () => require('@/app/watch/offline') },
  { path: '/watch/activity', load: () => require('@/app/watch/activity') },
  { path: '/watch/my-watches', load: () => require('@/app/watch/my-watches') },
  { path: '/watch/link-error', load: () => require('@/app/watch/link-error') },
  { path: '/dev', load: () => require('@/app/dev') },
  { path: '/catalog', load: () => require('@/app/catalog') },
];
/* eslint-enable @typescript-eslint/no-require-imports */

// The first render loads every module: allow more than the default 5 s.
jest.setTimeout(20000);

const SCENARIOS: ScenarioName[] = ['normal', 'sos', 'offline', 'lowBattery', 'empty', 'error'];

/** Loading indicators (LoadingState); step and activity progress bars carry a value and are not counted. */
function spinners() {
  return screen.queryAllByRole('progressbar').filter((element) => element.props.accessibilityValue === undefined);
}

afterEach(() => {
  cleanup();
});

describe.each(ROUTES)('$path', (route) => {
  it.each(SCENARIOS)('%s: renders, and the loading state ends', async (scenario) => {
    setMockScenario(scenario);
    mockParams = route.params ?? {};
    const Screen = route.load().default;
    await renderWithProviders(<Screen />);
    await waitFor(() => expect(spinners()).toHaveLength(0), { timeout: 3000 });
    expect(screen.queryAllByText(/\S/).length).toBeGreaterThan(0);
  });
});
