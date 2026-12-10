import type { z } from 'zod';

import type { LocationSource } from '@/shared/lib/schemas';

import type { positionSchema, tripSchema } from './schemas';

export type Position = z.infer<typeof positionSchema>;
export type Trip = z.infer<typeof tripSchema>;
export type { LocationSource };
