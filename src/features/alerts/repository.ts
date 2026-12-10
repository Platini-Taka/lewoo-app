import { createMockAlertsRepository } from './repository.mock';
import type { Alert, AlertFilter } from './types';

export interface AlertsRepository {
  /** Newest first. */
  getAlerts(filter?: AlertFilter): Promise<Alert[]>;
  markAlertRead(alertId: string): Promise<Alert>;
  markAllAlertsRead(watchId?: string): Promise<void>;
  /** "I'm on it": the current member takes charge (SOS). Other adults see who. */
  handleAlert(alertId: string): Promise<Alert>;
}

export const alertsRepository: AlertsRepository = createMockAlertsRepository();
