'use client';

import { useWorkspace } from '@/components/WorkspaceContext';

export function useStoreSimulation() {
  const {
    simulation,
    simulationPrefs,
    startSimulation,
    pauseSimulation,
    resumeSimulation,
    resetSimulation,
    clearSimulationFeed,
    updateSimulationPrefs,
  } = useWorkspace();

  return {
    simulation,
    prefs: simulationPrefs,
    start: startSimulation,
    pause: pauseSimulation,
    resume: resumeSimulation,
    reset: resetSimulation,
    clearFeed: clearSimulationFeed,
    updatePrefs: updateSimulationPrefs,
  };
}
