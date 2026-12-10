import { create } from 'zustand';

import { DEFAULT_SCENARIO, type ScenarioName } from './scenarios';

interface AppState {
  /** Watch (= child) shown on the map and the tabs. null: the first watch. */
  selectedWatchId: string | null;
  /** Simulated data scenario (developer menu). */
  activeScenario: ScenarioName;
  selectWatch: (watchId: string | null) => void;
  setScenario: (scenario: ScenarioName) => void;
}

export const useAppStore = create<AppState>()((set) => ({
  selectedWatchId: null,
  activeScenario: DEFAULT_SCENARIO,
  selectWatch: (selectedWatchId) => set({ selectedWatchId }),
  setScenario: (activeScenario) => set({ activeScenario }),
}));

/** Non-React access (repositories, simulated data). */
export function getActiveScenario(): ScenarioName {
  return useAppStore.getState().activeScenario;
}
