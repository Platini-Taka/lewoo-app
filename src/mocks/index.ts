// Simulated backend. Only the simulated repositories (features/*/repository.mock.ts) and tests use it.
export { GRACE_WATCH_ID, MEMBER_MOM_ID, NATHAN_WATCH_ID } from './family';
export { nextMockId } from './ids';
export { findOrThrow, getMockDb, resetMockDb, setMockLatency, simulate } from './runtime';
export { buildScenario } from './scenarios';
export { buildDefaultHealthAlertSettings } from './health';
export type { MockDb } from './types';
export { buildFirstPosition, buildLinkedWatch } from './linking';
