import { createMockHealthRepository } from './repository.mock';
import type { HealthAlertSettings, HealthConsent, HealthDataPolicy } from './types';

export interface HealthRepository {
  /** The parent's health tracking consent for a child (granted: false when never answered). */
  getConsent(watchId: string): Promise<HealthConsent>;
  /** Records "Activate" (true) or "Later" / stop tracking (false). */
  setConsent(watchId: string, granted: boolean): Promise<HealthConsent>;
  /** Health alerts of a child: all off with no threshold until the parent sets them. */
  getAlertSettings(watchId: string): Promise<HealthAlertSettings>;
  saveAlertSettings(settings: HealthAlertSettings): Promise<HealthAlertSettings>;
  /** Retention of health measures (privacy screen). */
  getDataPolicy(): Promise<HealthDataPolicy>;
}

export const healthRepository: HealthRepository = createMockHealthRepository();
