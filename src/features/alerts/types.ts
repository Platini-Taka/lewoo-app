import type { z } from 'zod';

import type { alertSchema, alertTypeSchema, sosEventSchema } from './schemas';

export type Alert = z.infer<typeof alertSchema>;
export type AlertType = z.infer<typeof alertTypeSchema>;
export type SosAlert = Extract<Alert, { type: 'sos' }>;
export type SosEvent = z.infer<typeof sosEventSchema>;

export interface AlertFilter {
  watchId?: string;
  types?: AlertType[];
}
