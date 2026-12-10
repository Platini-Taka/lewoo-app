import { createMockAccessRepository } from './repository.mock';
import type { Member, NewInvitation } from './types';

export interface AccessRepository {
  /** Adults allowed in the app for this family, admin first. */
  getMembers(): Promise<Member[]>;
  /** Sends an SMS invitation. The member stays "invited" until accepted. */
  inviteMember(input: NewInvitation): Promise<Member>;
}

export const accessRepository: AccessRepository = createMockAccessRepository();
