import { createMockChatRepository } from './repository.mock';
import type { Message, NewTextMessage } from './types';

export interface ChatRepository {
  /** Oldest first, as a conversation reads. */
  getMessages(watchId: string): Promise<Message[]>;
  /** Fails with limit_reached past watch.capabilities.textMaxChars. */
  sendTextMessage(input: NewTextMessage): Promise<Message>;
  markVoiceListened(messageId: string): Promise<Message>;
}

export const chatRepository: ChatRepository = createMockChatRepository();
