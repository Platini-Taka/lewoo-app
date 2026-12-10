import { z } from 'zod';

import { findOrThrow, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';

import type { AlertsRepository } from './repository';
import { alertSchema } from './schemas';
import type { Alert } from './types';

export function createMockAlertsRepository(): AlertsRepository {
  const replace = (alerts: Alert[], updated: Alert) => alerts.map((item) => (item.id === updated.id ? updated : item));

  return {
    getAlerts: (filter = {}) =>
      simulate((db) => {
        const selected = db.alerts
          .filter((alert) => !filter.watchId || alert.watchId === filter.watchId)
          .filter((alert) => !filter.types || filter.types.includes(alert.type))
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        return z.array(alertSchema).parse(selected);
      }),

    markAlertRead: (alertId) =>
      simulate((db) => {
        const updated: Alert = { ...findOrThrow(db.alerts, (alert) => alert.id === alertId, 'Alert'), read: true };
        db.alerts = replace(db.alerts, updated);
        return alertSchema.parse(updated);
      }),

    markAllAlertsRead: (watchId) =>
      simulate((db) => {
        db.alerts = db.alerts.map((alert) => (!watchId || alert.watchId === watchId ? { ...alert, read: true } : alert));
      }),

    handleAlert: (alertId) =>
      simulate((db) => {
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        const alert = findOrThrow(db.alerts, (item) => item.id === alertId, 'Alert');
        if (alert.handledBy) return alertSchema.parse(alert);
        const memberId = db.session.userId;
        // Every adult sees who took charge: the SOS timeline records it.
        const updated: Alert =
          alert.type === 'sos'
            ? {
                ...alert,
                read: true,
                handledBy: memberId,
                details: {
                  ...alert.details,
                  timeline: [...alert.details.timeline, { kind: 'handled', at: new Date().toISOString(), memberId }],
                },
              }
            : { ...alert, read: true, handledBy: memberId };
        db.alerts = replace(db.alerts, updated);
        return alertSchema.parse(updated);
      }),
  };
}
