import { createContext, createElement, useContext, type ReactNode } from 'react';
import { Platform } from 'react-native';

import { colors } from './colors';
import { radius } from './radius';
import type { TextVariant } from './typography';

/**
 * The ONLY place that reads Platform.OS (enforced by ESLint).
 * Screens and components ask `usePlatformTokens()` for iOS / Android differences.
 */
export type AppPlatform = 'ios' | 'android';

/** Web falls back to the iOS look. */
export const devicePlatform: AppPlatform = Platform.OS === 'android' ? 'android' : 'ios';

export interface PlatformTokens {
  platform: AppPlatform;
  isIos: boolean;
  isAndroid: boolean;
  /** Screen background. */
  background: string;
  /** Buttons: 14 px on iOS, pill (26 px) on Android. */
  buttonRadius: number;
  segmentRadius: number;
  chipRadius: number;
  sheetRadius: number;
  minTouchTarget: number;
  field: {
    radius: number;
    borderWidth: number;
    borderColor: string;
    background: string;
  };
  header: {
    /** iOS: large left-aligned title in the content. Android: app bar. */
    largeTitle: boolean;
    titleVariant: TextVariant;
    background: string;
    backIcon: 'chevron-back' | 'arrow-back';
    /** iOS shows a text label next to the back chevron. */
    showBackLabel: boolean;
  };
  tabBar: {
    background: string;
    borderTopWidth: number;
    borderColor: string;
    activeColor: string;
    inactiveColor: string;
    /** Material 3 active indicator behind the icon. */
    activePill: boolean;
    pillColor: string;
    pillWidth: number;
    /** Label font size: 11 on iOS, 12 on Android (Material). */
    labelSize: number;
    paddingTop: number;
  };
  /** Android shows a floating "Locate" button on the map. */
  showLocateFab: boolean;
  /** Closing a full-screen modal (SOS): iOS chevron + "Back", Android cross + "Close". */
  modalClose: { icon: 'chevron-back' | 'close'; label: 'back' | 'close' };
  /** Third-party sign-in offered on this platform (no effect in this phase). */
  socialSignIn: { provider: 'apple' | 'google'; icon: 'logo-apple' | 'logo-google' };
}

const iosTokens: PlatformTokens = {
  platform: 'ios',
  isIos: true,
  isAndroid: false,
  background: colors.backgroundIos,
  buttonRadius: 14,
  segmentRadius: 10,
  chipRadius: 20,
  sheetRadius: radius.sheet,
  minTouchTarget: 44,
  field: {
    radius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    background: colors.surface,
  },
  header: {
    largeTitle: true,
    titleVariant: 'largeTitle',
    background: colors.backgroundIos,
    backIcon: 'chevron-back',
    showBackLabel: true,
  },
  tabBar: {
    background: colors.iosTabBar,
    borderTopWidth: 1,
    borderColor: colors.iosTabBarBorder,
    activeColor: colors.primary,
    inactiveColor: colors.textSecondary,
    activePill: false,
    pillColor: colors.transparent,
    pillWidth: 32,
    labelSize: 11,
    paddingTop: 6,
  },
  showLocateFab: false,
  modalClose: { icon: 'chevron-back', label: 'back' },
  socialSignIn: { provider: 'apple', icon: 'logo-apple' },
};

const androidTokens: PlatformTokens = {
  platform: 'android',
  isIos: false,
  isAndroid: true,
  background: colors.backgroundAndroid,
  buttonRadius: 26,
  segmentRadius: 20,
  chipRadius: radius.sm,
  sheetRadius: 28,
  minTouchTarget: 48,
  field: {
    radius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    background: colors.transparent,
  },
  header: {
    largeTitle: false,
    titleVariant: 'title',
    background: colors.androidAppBar,
    backIcon: 'arrow-back',
    showBackLabel: false,
  },
  tabBar: {
    background: colors.androidAppBar,
    borderTopWidth: 0,
    borderColor: colors.transparent,
    activeColor: colors.androidOnActivePill,
    inactiveColor: colors.textSecondary,
    activePill: true,
    pillColor: colors.androidActivePill,
    pillWidth: 60,
    labelSize: 12,
    paddingTop: 12,
  },
  showLocateFab: true,
  modalClose: { icon: 'close', label: 'close' },
  socialSignIn: { provider: 'google', icon: 'logo-google' },
};

export function getPlatformTokens(platform: AppPlatform): PlatformTokens {
  return platform === 'android' ? androidTokens : iosTokens;
}

/** Picks a value for the given platform. */
export function selectByPlatform<T>(platform: AppPlatform, values: { ios: T; android: T }): T {
  return values[platform];
}

const PlatformOverrideContext = createContext<AppPlatform | null>(null);

/**
 * Forces a platform look for a subtree (component catalog, design reviews).
 * Without it, components follow the device.
 */
export function PlatformProvider({
  platform,
  children,
}: {
  platform: AppPlatform;
  children: ReactNode;
}) {
  return createElement(PlatformOverrideContext.Provider, { value: platform }, children);
}

export function useAppPlatform(): AppPlatform {
  return useContext(PlatformOverrideContext) ?? devicePlatform;
}

export function usePlatformTokens(): PlatformTokens {
  return getPlatformTokens(useAppPlatform());
}
