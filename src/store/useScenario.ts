import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useAppStore } from './appStore';
import type { ScenarioName } from './scenarios';

/** Active scenario and a setter that also drops every cached query, so screens reload. */
export function useScenario(): [ScenarioName, (scenario: ScenarioName) => void] {
  const queryClient = useQueryClient();
  const scenario = useAppStore((state) => state.activeScenario);
  const setScenario = useAppStore((state) => state.setScenario);
  const selectWatch = useAppStore((state) => state.selectWatch);

  const change = useCallback(
    (next: ScenarioName) => {
      setScenario(next);
      selectWatch(null);
      queryClient.removeQueries();
      void queryClient.invalidateQueries();
    },
    [queryClient, selectWatch, setScenario],
  );

  return [scenario, change];
}
