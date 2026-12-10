import { AppError } from '@/shared/lib/errors';
import { getActiveScenario, type ScenarioName } from '@/store';

import { buildScenario } from './scenarios';
import type { MockDb } from './types';

/**
 * Simulated backend: one in-memory dataset for the active scenario, rebuilt when
 * the scenario changes. Writes (new zone, message…) live until the next switch.
 */
let current: { scenario: ScenarioName; db: MockDb } | null = null;

export function getMockDb(): MockDb {
  const scenario = getActiveScenario();
  if (!current || current.scenario !== scenario) {
    current = { scenario, db: buildScenario(scenario) };
  }
  return current.db;
}

/** Forgets every simulated write (tests). */
export function resetMockDb(): void {
  current = null;
}

let latency = { min: 300, max: 800 };

/** Network delay range in ms. Tests set it to 0. */
export function setMockLatency(min: number, max: number = min): void {
  latency = { min, max };
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs `operation` against the dataset like a network call: random delay, then
 * a network error when the scenario is "error".
 */
export async function simulate<T>(operation: (db: MockDb) => T): Promise<T> {
  const delay = latency.min + Math.random() * (latency.max - latency.min);
  if (delay > 0) await wait(delay);
  if (getActiveScenario() === 'error') {
    throw new AppError('network', 'Simulated network error');
  }
  return operation(getMockDb());
}

/** Finds a record or fails like an API would (404). */
export function findOrThrow<T>(items: readonly T[], predicate: (item: T) => boolean, what: string): T {
  const found = items.find(predicate);
  if (!found) throw new AppError('not_found', `${what} not found`);
  return found;
}
