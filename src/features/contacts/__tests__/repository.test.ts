import { describe, expect, it } from '@jest/globals';

import { NATHAN_WATCH_ID } from '@/mocks';
import { setMockScenario } from '@/mocks/testing';

import { contactsRepository } from '../repository';

const newContact = (name: string, sosOrder: 1 | 2 | 3 | null = null) => ({
  watchId: NATHAN_WATCH_ID,
  name,
  phone: '600003456',
  canCall: true,
  sosOrder,
});

describe('contacts repository', () => {
  it('normal: 7 contacts, the 3 SOS numbers first and in order', async () => {
    setMockScenario('normal');
    const contacts = await contactsRepository.getContacts(NATHAN_WATCH_ID);

    expect(contacts).toHaveLength(7);
    expect(contacts.slice(0, 3).map((contact) => contact.sosOrder)).toEqual([1, 2, 3]);
    expect(contacts.filter((contact) => contact.sosOrder !== null)).toHaveLength(3);
  });

  it('error: fails with a network error', async () => {
    setMockScenario('error');
    await expect(contactsRepository.getContacts(NATHAN_WATCH_ID)).rejects.toMatchObject({ code: 'network' });
  });

  it('refuses a 4th SOS number', async () => {
    setMockScenario('normal');
    await expect(contactsRepository.createContact(newContact('Cousin', 1))).rejects.toMatchObject({
      code: 'limit_reached',
    });

    const contacts = await contactsRepository.getContacts(NATHAN_WATCH_ID);
    const plain = contacts.find((contact) => contact.sosOrder === null);
    await expect(contactsRepository.setSosOrder(plain?.id ?? '', 2)).rejects.toMatchObject({
      code: 'limit_reached',
    });
  });

  it('lets an SOS slot move once it is freed', async () => {
    setMockScenario('normal');
    const contacts = await contactsRepository.getContacts(NATHAN_WATCH_ID);
    const third = contacts.find((contact) => contact.sosOrder === 3);
    const plain = contacts.find((contact) => contact.sosOrder === null);

    await contactsRepository.setSosOrder(third?.id ?? '', null);
    await expect(contactsRepository.setSosOrder(plain?.id ?? '', 3)).resolves.toMatchObject({ sosOrder: 3 });
  });

  it('stores only the masked phone number', async () => {
    setMockScenario('normal');
    const created = await contactsRepository.createContact(newContact('Cousin'));
    expect(created.phoneMasked).toBe('+237 6•• •• 34 56');
    expect(JSON.stringify(created)).not.toContain('600003456');
  });

  it('refuses a 16th contact', async () => {
    setMockScenario('normal');
    for (let i = 8; i <= 15; i += 1) {
      await contactsRepository.createContact(newContact(`Contact ${i}`));
    }
    await expect(contactsRepository.getContacts(NATHAN_WATCH_ID)).resolves.toHaveLength(15);
    await expect(contactsRepository.createContact(newContact('Contact 16'))).rejects.toMatchObject({
      code: 'limit_reached',
    });
  });
});

describe('contacts repository: SOS replacement', () => {
  it('the replaced contact gives its slot and stays in the phone book', async () => {
    setMockScenario('normal');
    const before = await contactsRepository.getContacts(NATHAN_WATCH_ID);
    const third = before.find((contact) => contact.sosOrder === 3);
    if (!third) throw new Error('Expected an SOS 3');

    const created = await contactsRepository.createContact({ ...newContact('Tonton', 3), replacesSosContactId: third.id });
    expect(created.sosOrder).toBe(3);

    const after = await contactsRepository.getContacts(NATHAN_WATCH_ID);
    expect(after).toHaveLength(before.length + 1);
    expect(after.find((contact) => contact.id === third.id)?.sosOrder).toBeNull();
    expect(after.filter((contact) => contact.sosOrder !== null)).toHaveLength(3);
  });
});
