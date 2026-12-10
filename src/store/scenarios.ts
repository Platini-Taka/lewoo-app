/**
 * Simulated data scenarios, chosen in the hidden developer menu.
 * The list lives in store/ (not mocks/) so screens can show it without importing mocks.
 */
export const SCENARIOS = ['normal', 'sos', 'offline', 'lowBattery', 'empty', 'error'] as const;

export type ScenarioName = (typeof SCENARIOS)[number];

export const DEFAULT_SCENARIO: ScenarioName = 'normal';
