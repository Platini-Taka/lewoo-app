import { z } from 'zod';

import { findOrThrow, nextMockId, simulate } from '@/mocks';
import { AppError } from '@/shared/lib/errors';
import { maskCameroonPhone } from '@/shared/lib/phone';

import type { ContactsRepository } from './repository';
import { assertCanAddContact, assertCanAssignSos } from './rules';
import { contactSchema, newContactSchema } from './schemas';
import type { Contact } from './types';

function byDisplayOrder(a: Contact, b: Contact): number {
  if (a.sosOrder !== null && b.sosOrder !== null) return a.sosOrder - b.sosOrder;
  if (a.sosOrder !== null) return -1;
  if (b.sosOrder !== null) return 1;
  return a.name.localeCompare(b.name, 'fr');
}

export function createMockContactsRepository(): ContactsRepository {
  return {
    getContacts: (watchId) =>
      simulate((db) =>
        z.array(contactSchema).parse(db.contacts.filter((contact) => contact.watchId === watchId).sort(byDisplayOrder)),
      ),

    createContact: (input) =>
      simulate((db) => {
        const data = newContactSchema.parse(input);
        const watch = findOrThrow(db.watches, (item) => item.id === data.watchId, 'Watch');
        // Replacing an SOS number: the replaced contact loses its slot but stays in the phone book.
        if (data.replacesSosContactId) {
          findOrThrow(db.contacts, (contact) => contact.id === data.replacesSosContactId, 'Contact');
          db.contacts = db.contacts.map((contact) =>
            contact.id === data.replacesSosContactId ? { ...contact, sosOrder: null } : contact,
          );
        }
        const existing = db.contacts.filter((contact) => contact.watchId === data.watchId);
        assertCanAddContact(existing, watch.capabilities);
        if (data.sosOrder !== null) assertCanAssignSos(existing, watch.capabilities, data.sosOrder, null);
        const created = contactSchema.parse({
          id: nextMockId('contact'),
          watchId: data.watchId,
          name: data.name,
          // The full number goes to the watch; the app keeps only the masked form.
          phoneMasked: maskCameroonPhone(data.phone),
          canCall: data.canCall,
          sosOrder: data.sosOrder,
        });
        db.contacts = [...db.contacts, created];
        return created;
      }),

    deleteContact: (contactId) =>
      simulate((db) => {
        findOrThrow(db.contacts, (contact) => contact.id === contactId, 'Contact');
        db.contacts = db.contacts.filter((contact) => contact.id !== contactId);
      }),

    setSosOrder: (contactId, order) =>
      simulate((db) => {
        const contact = findOrThrow(db.contacts, (item) => item.id === contactId, 'Contact');
        const watch = findOrThrow(db.watches, (item) => item.id === contact.watchId, 'Watch');
        if (order !== null) {
          const siblings = db.contacts.filter((item) => item.watchId === contact.watchId);
          assertCanAssignSos(siblings, watch.capabilities, order, contactId);
        }
        const updated = contactSchema.parse({ ...contact, sosOrder: order });
        db.contacts = db.contacts.map((item) => (item.id === contactId ? updated : item));
        return updated;
      }),

    moveSosContact: (contactId, direction) =>
      simulate((db) => {
        const contact = findOrThrow(db.contacts, (item) => item.id === contactId, 'Contact');
        if (contact.sosOrder === null) throw new AppError('invalid_input', 'Not an SOS number');
        const target = contact.sosOrder + (direction === 'up' ? -1 : 1);
        const other = findOrThrow(
          db.contacts,
          (item) => item.watchId === contact.watchId && item.sosOrder === target,
          'SOS contact',
        );
        db.contacts = db.contacts.map((item) => {
          if (item.id === contact.id) return contactSchema.parse({ ...item, sosOrder: other.sosOrder });
          if (item.id === other.id) return contactSchema.parse({ ...item, sosOrder: contact.sosOrder });
          return item;
        });
        return z.array(contactSchema).parse(db.contacts.filter((item) => item.watchId === contact.watchId).sort(byDisplayOrder));
      }),
  };
}
