import { ALL_EVENT_TYPES, generateBusinessEvent } from './eventGenerator';
import type {
  SimulationActivityProfile,
  SimulationEvent,
  SimulationMetrics,
  SimulationPreferences,
  SimulationSpeed,
  SimulationState,
  SimulationStoreData,
} from '../types/simulation.types';

export const DEFAULT_SIMULATION_PREFERENCES: SimulationPreferences = {
  speed: 'normal',
  activityProfile: 'realistic',
  minIntervalMs: 5000,
  maxIntervalMs: 15000,
  enabledEventTypes: [...ALL_EVENT_TYPES],
  maxFeedSize: 40,
};

export const INITIAL_SIMULATION_METRICS: SimulationMetrics = {
  eventsGenerated: 0,
  ordersGenerated: 0,
  revenueGenerated: 0,
  elapsedSeconds: 0,
  lastEventAt: null,
};

export function createInitialSimulationState(): SimulationState {
  return {
    status: 'idle',
    events: [],
    metrics: { ...INITIAL_SIMULATION_METRICS },
    nextOrderSeq: 241,
    nextCustomerSeq: 301,
    nextEventSeq: 1001,
  };
}

export function getNextDelayMs(
  prefs: SimulationPreferences,
  rng: () => number = Math.random,
): number {
  const speedScale: Record<SimulationSpeed, number> = {
    slow: 1.5,
    normal: 1.0,
    fast: 0.38,
  };
  const profileScale: Record<SimulationActivityProfile, number> = {
    realistic: 1.0,
    high: 0.55,
  };

  const minMs = Math.max(1200, prefs.minIntervalMs * speedScale[prefs.speed] * profileScale[prefs.activityProfile]);
  const maxMs = Math.max(minMs + 500, prefs.maxIntervalMs * speedScale[prefs.speed] * profileScale[prefs.activityProfile]);
  return Math.round(minMs + rng() * (maxMs - minMs));
}

export function stepSimulation(
  sim: SimulationState,
  data: SimulationStoreData,
  prefs: SimulationPreferences,
  options?: { nowMs?: number; rng?: () => number },
): {
  nextSim: SimulationState;
  nextData: SimulationStoreData;
  emittedEvent: SimulationEvent;
} {
  const result = generateBusinessEvent({
    orders: data.orders,
    customers: data.customers,
    products: data.products,
    enabledEventTypes: prefs.enabledEventTypes,
    nextOrderSeq: sim.nextOrderSeq,
    nextCustomerSeq: sim.nextCustomerSeq,
    nextEventSeq: sim.nextEventSeq,
    nowMs: options?.nowMs,
    rng: options?.rng,
  });

  const maxSize = Math.max(10, prefs.maxFeedSize);
  const nextEvents = [result.event, ...sim.events].slice(0, maxSize);

  const nextSim: SimulationState = {
    ...sim,
    events: nextEvents,
    nextOrderSeq: result.nextOrderSeq,
    nextCustomerSeq: result.nextCustomerSeq,
    nextEventSeq: result.nextEventSeq,
    metrics: {
      ...sim.metrics,
      eventsGenerated: sim.metrics.eventsGenerated + 1,
      ordersGenerated: sim.metrics.ordersGenerated + (result.orderCreated ? 1 : 0),
      revenueGenerated: Math.round((sim.metrics.revenueGenerated + result.revenueDelta) * 100) / 100,
      lastEventAt: result.event.timestamp,
    },
  };

  return {
    nextSim,
    nextData: {
      orders: result.nextOrders,
      customers: result.nextCustomers,
      products: result.nextProducts,
    },
    emittedEvent: result.event,
  };
}
