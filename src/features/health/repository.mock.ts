import { buildDefaultHealthAlertSettings, findOrThrow, simulate } from '@/mocks';

import type { HealthRepository } from './repository';
import { buildSnapshot } from './rules';
import { healthAlertSettingsSchema, healthConsentSchema, healthDataPolicySchema, healthSnapshotSchema } from './schemas';

export function createMockHealthRepository(): HealthRepository {
  return {
    getConsent: (watchId) =>
      simulate((db) => {
        findOrThrow(db.watches, (watch) => watch.id === watchId, 'Watch');
        const consent = db.healthConsents.find((item) => item.watchId === watchId);
        return healthConsentSchema.parse(consent ?? { watchId, granted: false, decidedAt: null });
      }),

    setConsent: (watchId, granted) =>
      simulate((db) => {
        findOrThrow(db.watches, (watch) => watch.id === watchId, 'Watch');
        const consent = healthConsentSchema.parse({ watchId, granted, decidedAt: new Date().toISOString() });
        db.healthConsents = [...db.healthConsents.filter((item) => item.watchId !== watchId), consent];
        return consent;
      }),

    getAlertSettings: (watchId) =>
      simulate((db) => {
        findOrThrow(db.watches, (watch) => watch.id === watchId, 'Watch');
        const settings = db.healthAlertSettings.find((item) => item.watchId === watchId);
        return healthAlertSettingsSchema.parse(settings ?? buildDefaultHealthAlertSettings(watchId));
      }),

    saveAlertSettings: (input) =>
      simulate((db) => {
        const settings = healthAlertSettingsSchema.parse(input);
        findOrThrow(db.watches, (watch) => watch.id === settings.watchId, 'Watch');
        db.healthAlertSettings = [...db.healthAlertSettings.filter((item) => item.watchId !== settings.watchId), settings];
        return settings;
      }),

    getSnapshot: (watchId) =>
      simulate((db) => {
        const watch = findOrThrow(db.watches, (item) => item.id === watchId, 'Watch');
        const consent = db.healthConsents.find((item) => item.watchId === watchId);
        if (!consent?.granted) return null;
        const record = db.healthReadings.find((item) => item.watchId === watchId);
        if (!record) return null;
        return healthSnapshotSchema.parse(buildSnapshot(record, watch.capabilities.healthMetrics));
      }),

    getDataPolicy: () => simulate((db) => healthDataPolicySchema.parse(db.healthDataPolicy)),
  };
}
