import { useAppStore, type ScenarioName } from '@/store';

import { resetMockDb, setMockLatency } from './runtime';

/** Test helper: instant responses, fresh dataset, given scenario. */
export function setMockScenario(scenario: ScenarioName): void {
  setMockLatency(0);
  resetMockDb();
  useAppStore.setState({ activeScenario: scenario, selectedWatchId: null });
}
