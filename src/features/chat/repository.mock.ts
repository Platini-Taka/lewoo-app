import { z } from 'zod';

import { findOrThrow, nextMockId, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';

import type { ChatRepository } from './repository';
import { assertTextFits } from './rules';
import { messageSchema, newTextMessageSchema } from './schemas';
import type { Message } from './types';

export function createMockChatRepository(): ChatRepository {
  return {
    getMessages: (watchId) =>
      simulate((db) =>
        z
          .array(messageSchema)
          .parse(
            db.messages
              .filter((message) => message.watchId === watchId)
              .sort((a, b) => Date.parse(a.sentAt) - Date.parse(b.sentAt)),
          ),
      ),

    sendTextMessage: (input) =>
      simulate((db) => {
        const data = newTextMessageSchema.parse(input);
        if (!db.session) throw new AppError('unauthorized', 'Not signed in');
        const watch = findOrThrow(db.watches, (item) => item.id === data.watchId, 'Watch');
        assertTextFits(data.text, watch.capabilities);
        const author = db.members.find((member) => member.id === db.session?.userId);
        const message: Message = messageSchema.parse({
          id: nextMockId('msg'),
          watchId: data.watchId,
          kind: 'text',
          text: data.text,
          from: 'adult',
          authorId: db.session.userId,
          authorName: author?.name ?? db.session.name,
          sentAt: new Date().toISOString(),
          // Offline watch: queued, delivered when it reconnects.
          status: watch.online ? 'delivered' : 'sent',
        });
        db.messages = [...db.messages, message];
        return message;
      }),

    markVoiceListened: (messageId) =>
      simulate((db) => {
        const message = findOrThrow(db.messages, (item) => item.id === messageId, 'Message');
        if (message.kind !== 'voice') throw new AppError('invalid_input', 'Not a voice message');
        const updated = messageSchema.parse({ ...message, status: 'listened' });
        db.messages = db.messages.map((item) => (item.id === messageId ? updated : item));
        return updated;
      }),
  };
}
