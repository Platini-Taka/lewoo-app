import { describe, expect, it } from '@jest/globals';

import { geofenceFormSchema } from '../schemas';

function firstError(result: { success: boolean; error?: { issues: { message: string }[] } }): string | null {
  return result.success ? null : (result.error?.issues[0]?.message ?? 'unknown');
}

describe('zone form validation', () => {
  const valid = { name: 'Maison', radiusM: 250, alertOnEnter: true, alertOnExit: true };

  it('accepts a named zone with at least one alert', () => {
    expect(firstError(geofenceFormSchema.safeParse(valid))).toBeNull();
    expect(firstError(geofenceFormSchema.safeParse({ ...valid, alertOnEnter: false }))).toBeNull();
  });

  it('name required, at most 30 characters', () => {
    expect(firstError(geofenceFormSchema.safeParse({ ...valid, name: '' }))).toBe('validation.required');
    expect(firstError(geofenceFormSchema.safeParse({ ...valid, name: 'Z'.repeat(31) }))).toBe('validation.zoneNameTooLong');
  });

  it('at least one alert (entry or exit)', () => {
    expect(firstError(geofenceFormSchema.safeParse({ ...valid, alertOnEnter: false, alertOnExit: false }))).toBe(
      'validation.alertRequired',
    );
  });
});
