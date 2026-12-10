import { createMockAccessRepository } from './repository.mock';
import type { LocationView, Member, NewInvitation } from './types';

export interface AccessRepository {
  /** Adults allowed in the app for this family, admin first. */
  getMembers(): Promise<Member[]>;
  /** Sends an SMS invitation. The member stays "invited" until accepted. */
  inviteMember(input: NewInvitation): Promise<Member>;
  /** Who looked at the children's position, most recent first (privacy). */
  getLocationViews(): Promise<LocationView[]>;
  /** Prepares an export of the account data; a download link is sent by SMS. */
  requestDataExport(): Promise<{ requestedAt: string }>;
}

export const accessRepository: AccessRepository = createMockAccessRepository();
