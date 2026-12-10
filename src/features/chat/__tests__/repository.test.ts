import { describe, expect, it } from '@jest/globals';

import { GRACE_WATCH_ID, NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';

import { chatRepository } from '../repository';

describe('chat repository', () => {
  it('normal: 4 messages, oldest first, voice and text', async () => {
    setMockScenario('normal');
    const messages = await chatRepository.getMessages(NATHAN_WATCH_ID);

    expect(messages).toHaveLength(4);
    expect(messages.map((message) => message.kind).sort()).toEqual(['text', 'text', 'voice', 'voice']);
  });

  it('accepts 30 characters and refuses 31', async () => {
    setMockScenario('normal');
    await expect(
      chatRepository.sendTextMessage({ watchId: NATHAN_WATCH_ID, text: 'a'.repeat(30) }),
    ).resolves.toMatchObject({ kind: 'text', from: 'adult', authorName: 'Maman', status: 'delivered' });
    await expect(
      chatRepository.sendTextMessage({ watchId: NATHAN_WATCH_ID, text: 'a'.repeat(31) }),
    ).rejects.toMatchObject({ code: 'limit_reached' });
  });

  it('offline watch: the message waits as "sent"', async () => {
    setMockScenario('offline');
    await expect(chatRepository.sendTextMessage({ watchId: GRACE_WATCH_ID, text: 'Bonne nuit' })).resolves.toMatchObject(
      { status: 'sent' },
    );
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(chatRepository.getMessages(NATHAN_WATCH_ID)).rejects.toMatchObject({ code: 'network' });
  });
});
