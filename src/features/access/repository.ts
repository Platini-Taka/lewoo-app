import { createMockAccessRepository } from './repository.mock';
import type { Invitation, LocationView, Member, NewInvitation } from './types';

export interface AccessRepository {
  /** Adults allowed in the app for this family, admin first. */
  getMembers(): Promise<Member[]>;
  /** Sends an SMS invitation. The member stays "invited" until accepted. */
  inviteMember(input: NewInvitation): Promise<Member>;
  /** Who looked at the children's position, most recent first (privacy). */
  getLocationViews(): Promise<LocationView[]>;
  /** Admin only: removes an adult's access (or cancels a pending invitation). */
  removeMember(memberId: string): Promise<void>;
  /** Admin only: another active adult becomes admin, the current admin becomes parent. */
  transferAdmin(memberId: string): Promise<Member[]>;
  /** Invitation opened from its link. Fails with not_found if unknown or expired. */
  getInvitation(token: string): Promise<Invitation>;
  respondToInvitation(token: string, accept: boolean): Promise<Invitation>;
  /** Prepares an export of the account data; a download link is sent by SMS. */
  requestDataExport(): Promise<{ requestedAt: string }>;
}

export const accessRepository: AccessRepository = createMockAccessRepository();
