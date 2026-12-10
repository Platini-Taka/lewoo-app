import type { MemberRights, MemberRole } from './types';

/** Rights granted by each role (mockups: Admin = all, Parent = location, messages, alerts, Viewer = location and SOS). */
export const ROLE_RIGHTS: Record<MemberRole, MemberRights> = {
  admin: {
    viewLocation: true,
    receiveAlerts: 'all',
    sendMessages: true,
    manageContacts: true,
    manageGeofences: true,
    manageWatch: true,
    manageMembers: true,
  },
  parent: {
    viewLocation: true,
    receiveAlerts: 'all',
    sendMessages: true,
    manageContacts: false,
    manageGeofences: false,
    manageWatch: false,
    manageMembers: false,
  },
  viewer: {
    viewLocation: true,
    receiveAlerts: 'sos_only',
    sendMessages: false,
    manageContacts: false,
    manageGeofences: false,
    manageWatch: false,
    manageMembers: false,
  },
};
