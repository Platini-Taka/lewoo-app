import type { z } from 'zod';

import type { alertSchema, alertTypeSchema } from './schemas';

export type Alert = z.infer<typeof alertSchema>;
export type AlertType = z.infer<typeof alertTypeSchema>;
export type SosAlert = Extract<Alert, { type: 'sos' }>;

export interface AlertFilter {
  watchId?: string;
  types?: AlertType[];
}
