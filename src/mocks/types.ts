import type { Invitation, LocationView, Member } from '@/features/access';
import type { Alert } from '@/features/alerts';
import type { Session } from '@/features/auth';
import type { Message } from '@/features/chat';
import type { Contact } from '@/features/contacts';
import type { Geofence } from '@/features/geofences';
import type { HealthAlertSettings, HealthConsent, HealthDataPolicy } from '@/features/health';
import type { HealthReadings } from '@/features/health/types';
import type { Position, Trip } from '@/features/location';
import type { Watch, WatchActivity } from '@/features/watches';

/** In-memory "backend" for one scenario. Simulated repositories read and mutate it. */
export interface MockDb {
  session: Session | null;
  watches: Watch[];
  /** Latest known position, one per watch. */
  lastPositions: Position[];
  /** Today's trip, at most one per watch. */
  trips: Trip[];
  geofences: Geofence[];
  alerts: Alert[];
  contacts: Contact[];
  messages: Message[];
  members: Member[];
  /** Today's activity, one per watch. */
  activities: WatchActivity[];
  /** Privacy log: who viewed a child's position. */
  locationViews: LocationView[];
  /** Invitations sent to other adults, opened from lewoo://invitation/<token>. */
  invitations: Invitation[];
  /** Health tracking consent, one per watch at most (none: never answered). */
  healthConsents: HealthConsent[];
  /** Health alerts saved by the parent (none: the defaults, all off). */
  healthAlertSettings: HealthAlertSettings[];
  healthDataPolicy: HealthDataPolicy;
  /** Latest health measures reported by each watch (simulated, "Demo" badge). */
  healthReadings: HealthReadings[];
}
