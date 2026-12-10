import type { z } from 'zod';

import type { messageSchema, newTextMessageSchema } from './schemas';

export type Message = z.infer<typeof messageSchema>;
export type MessageStatus = Message['status'];
export type NewTextMessage = z.infer<typeof newTextMessageSchema>;
