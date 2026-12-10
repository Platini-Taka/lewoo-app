import type { WatchCapabilities } from '@/features/watches';
import { AppError } from '@/shared/lib/errors';

import type { Contact, SosOrder } from './types';

/** Refuses a contact beyond the watch phone book size. */
export function assertCanAddContact(existing: readonly Contact[], capabilities: WatchCapabilities): void {
  if (existing.length >= capabilities.maxContacts) {
    throw new AppError('limit_reached', 'Contact limit reached', { limit: capabilities.maxContacts });
  }
}

/**
 * Refuses an SOS slot beyond the watch limit, or already taken by another contact.
 * `contactId`: the contact receiving the slot (ignored when counting).
 */
export function assertCanAssignSos(
  existing: readonly Contact[],
  capabilities: WatchCapabilities,
  order: SosOrder,
  contactId: string | null,
): void {
  if (order > capabilities.maxSosNumbers) {
    throw new AppError('limit_reached', 'SOS slot beyond the watch limit', { limit: capabilities.maxSosNumbers });
  }
  const others = existing.filter((contact) => contact.id !== contactId && contact.sosOrder !== null);
  if (others.length >= capabilities.maxSosNumbers) {
    throw new AppError('limit_reached', 'SOS numbers limit reached', { limit: capabilities.maxSosNumbers });
  }
  if (others.some((contact) => contact.sosOrder === order)) {
    throw new AppError('invalid_input', 'SOS slot already used', { order });
  }
}

