import { createMockContactsRepository } from './repository.mock';
import type { Contact, NewContact, SosOrder } from './types';

export interface ContactsRepository {
  /** SOS numbers first (1, 2, 3), then the phone book alphabetically. */
  getContacts(watchId: string): Promise<Contact[]>;
  /** Fails with limit_reached past maxContacts or maxSosNumbers. */
  createContact(input: NewContact): Promise<Contact>;
  deleteContact(contactId: string): Promise<void>;
  /** Gives (or removes, with null) an SOS slot. */
  setSosOrder(contactId: string, order: SosOrder | null): Promise<Contact>;
  /** Swaps an SOS number with the one called just before (up) or just after (down). */
  moveSosContact(contactId: string, direction: 'up' | 'down'): Promise<Contact[]>;
}

export const contactsRepository: ContactsRepository = createMockContactsRepository();
