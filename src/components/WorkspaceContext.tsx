'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  ReactNode,
} from 'react';
import { CUSTOMERS, ORDERS, PRODUCTS_CATALOG } from '@/lib/data';
import { DEFAULT_RFM_THRESHOLDS, DEFAULT_SCENARIO_INPUTS } from '@/lib/analytics';
import {
  createInitialSimulationState,
  DEFAULT_SIMULATION_PREFERENCES,
  getNextDelayMs,
  stepSimulation,
} from '@/features/live-simulation/services/simulationEngine';
import type {
  SimulationPreferences,
  SimulationState,
  SimulationStoreData,
} from '@/features/live-simulation/types/simulation.types';
import type {
  CustomerRecord,
  InsightState,
  Order,
  OrderStatus,
  ProductCatalogItem,
  RfmThresholds,
  ScenarioInputs,
} from '@/lib/types';
import { useI18n } from '@/lib/i18n';
import { useToast } from './ToastProvider';

const WORKSPACE_KEY = 'pulseboard-workspace-v2';
const WORKSPACE_EVENT = 'pulseboard-workspace-change';

interface SerializedOrder extends Omit<Order, 'date'> {
  date: string;
}

interface PersistedWorkspace {
  sidebarCollapsed: boolean;
  statusOverrides: Record<string, OrderStatus>;
  insightStates: Record<string, InsightState>;
  rfmThresholds: RfmThresholds;
  scenarioInputs: ScenarioInputs;
  importedOrders: SerializedOrder[];
  onboardingSeen: boolean;
  simPrefs: SimulationPreferences;
}

const DEFAULT_PERSISTED: PersistedWorkspace = {
  sidebarCollapsed: false,
  statusOverrides: {},
  insightStates: {},
  rfmThresholds: DEFAULT_RFM_THRESHOLDS,
  scenarioInputs: DEFAULT_SCENARIO_INPUTS,
  importedOrders: [],
  onboardingSeen: false,
  simPrefs: DEFAULT_SIMULATION_PREFERENCES,
};

let cachedWorkspaceRaw: string | null = null;
let cachedWorkspace: PersistedWorkspace = DEFAULT_PERSISTED;

function parseWorkspace(): PersistedWorkspace {
  try {
    const raw = localStorage.getItem(WORKSPACE_KEY);
    if (raw === cachedWorkspaceRaw) return cachedWorkspace;
    cachedWorkspaceRaw = raw;
    if (!raw) {
      cachedWorkspace = DEFAULT_PERSISTED;
      return cachedWorkspace;
    }
    const obj = JSON.parse(raw) as Partial<PersistedWorkspace>;
    const parsed: PersistedWorkspace = {
      sidebarCollapsed: Boolean(obj.sidebarCollapsed),
      statusOverrides:
        obj.statusOverrides && typeof obj.statusOverrides === 'object' ? obj.statusOverrides : {},
      insightStates: obj.insightStates && typeof obj.insightStates === 'object' ? obj.insightStates : {},
      rfmThresholds:
        obj.rfmThresholds && typeof obj.rfmThresholds.recentDaysHot === 'number'
          ? { ...DEFAULT_RFM_THRESHOLDS, ...obj.rfmThresholds }
          : DEFAULT_RFM_THRESHOLDS,
      scenarioInputs:
        obj.scenarioInputs && typeof obj.scenarioInputs.orderGrowthPct === 'number'
          ? { ...DEFAULT_SCENARIO_INPUTS, ...obj.scenarioInputs }
          : DEFAULT_SCENARIO_INPUTS,
      importedOrders: Array.isArray(obj.importedOrders) ? obj.importedOrders : [],
      onboardingSeen: Boolean(obj.onboardingSeen),
      simPrefs:
        obj.simPrefs && typeof obj.simPrefs.speed === 'string'
          ? { ...DEFAULT_SIMULATION_PREFERENCES, ...obj.simPrefs }
          : DEFAULT_SIMULATION_PREFERENCES,
    };
    cachedWorkspace = parsed;
    return parsed;
  } catch {
    return DEFAULT_PERSISTED;
  }
}

function getServerSnapshot(): PersistedWorkspace {
  return DEFAULT_PERSISTED;
}

function subscribe(cb: () => void) {
  window.addEventListener(WORKSPACE_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(WORKSPACE_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function writeWorkspace(next: PersistedWorkspace) {
  try {
    const serialized = JSON.stringify(next);
    cachedWorkspaceRaw = serialized;
    cachedWorkspace = next;
    localStorage.setItem(WORKSPACE_KEY, serialized);
  } catch {
    /* ignore storage failure */
  }
  window.dispatchEvent(new Event(WORKSPACE_EVENT));
}

function cloneBaseProducts(): ProductCatalogItem[] {
  return PRODUCTS_CATALOG.map((p) => ({ ...p }));
}

function cloneBaseCustomers(): CustomerRecord[] {
  return CUSTOMERS.map((c) => ({ ...c }));
}

interface WorkspaceContextValue {
  orders: Order[];
  customers: CustomerRecord[];
  productsCatalog: ProductCatalogItem[];
  importedCount: number;
  sidebarCollapsed: boolean;
  statusOverrides: Record<string, OrderStatus>;
  insightStates: Record<string, InsightState>;
  rfmThresholds: RfmThresholds;
  scenarioInputs: ScenarioInputs;
  onboardingOpen: boolean;
  onboardingSeen: boolean;
  simulation: SimulationState;
  simulationPrefs: SimulationPreferences;
  startSimulation: () => void;
  pauseSimulation: () => void;
  resumeSimulation: () => void;
  resetSimulation: () => void;
  clearSimulationFeed: () => void;
  updateSimulationPrefs: (patch: Partial<SimulationPreferences>) => void;
  toggleSidebarCollapsed: () => void;
  setOrderStatusOverride: (orderId: string, status: OrderStatus) => void;
  resetStatusOverrides: () => void;
  setInsightState: (id: string, state: InsightState) => void;
  setRfmThresholds: (next: RfmThresholds) => void;
  resetRfmThresholds: () => void;
  setScenarioInputs: (next: ScenarioInputs) => void;
  resetScenarioInputs: () => void;
  importCsvOrders: (newOrders: Order[]) => void;
  clearImportedOrders: () => void;
  openOnboarding: () => void;
  closeOnboarding: (markSeen?: boolean) => void;
  resetWorkspace: () => void;
}

const WorkspaceCtx = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const persisted = useSyncExternalStore(subscribe, parseWorkspace, getServerSnapshot);
  const { locale } = useI18n();
  const { toast } = useToast();
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  // Live simulation runtime state (never persisted as running across page reloads)
  const [simState, setSimState] = useState<SimulationState>(() => createInitialSimulationState());
  const [simStoreData, setSimStoreData] = useState<SimulationStoreData>(() => ({
    orders: [],
    customers: cloneBaseCustomers(),
    products: cloneBaseProducts(),
  }));

  const simRef = useRef({ simState, simStoreData });
  useEffect(() => {
    simRef.current = { simState, simStoreData };
  }, [simState, simStoreData]);

  const localeRef = useRef(locale);
  useEffect(() => {
    localeRef.current = locale;
  }, [locale]);

  const toastRef = useRef(toast);
  useEffect(() => {
    toastRef.current = toast;
  }, [toast]);

  // Combine imported CSV orders + base demo ORDERS + simulated orders + status overrides
  const orders = useMemo<Order[]>(() => {
    const imported: Order[] = persisted.importedOrders
      .map((raw) => {
        const d = new Date(raw.date);
        if (Number.isNaN(d.getTime())) return null;
        return { ...raw, date: d, isImported: true } as Order;
      })
      .filter((x): x is Order => x !== null);

    const combined = [...simStoreData.orders, ...imported, ...ORDERS];
    return combined
      .map((o) => ({
        ...o,
        status: persisted.statusOverrides[o.id] ?? o.status,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [simStoreData.orders, persisted.importedOrders, persisted.statusOverrides]);

  const ordersRef = useRef(orders);
  useEffect(() => {
    ordersRef.current = orders;
  }, [orders]);

  // Single centralized simulation timer + 1s elapsed ticker
  useEffect(() => {
    if (simState.status !== 'running') return;

    let cancelled = false;
    let eventTimer: ReturnType<typeof setTimeout> | null = null;

    const runStep = () => {
      if (cancelled) return;
      const prefs = parseWorkspace().simPrefs;
      const curr = simRef.current;

      // Feed current merged orders (base + imported + simulated) into generator for valid business rules
      const { nextSim, nextData, emittedEvent } = stepSimulation(
        curr.simState,
        {
          orders: ordersRef.current,
          customers: curr.simStoreData.customers,
          products: curr.simStoreData.products,
        },
        prefs,
      );

      // Extract only simulated orders to avoid duplicating base ORDERS inside simStoreData.orders
      const simulatedOnlyOrders = nextData.orders.filter((o) => o.isSimulated);
      // Propagate status/payment mutations back to base/imported orders if an existing order changed
      const mutatedOrderMap = new Map(
        nextData.orders
          .filter((o) => !o.isSimulated && o.id === emittedEvent.relatedOrderId)
          .map((o) => [o.id, o]),
      );

      if (mutatedOrderMap.size > 0) {
        const mutated = mutatedOrderMap.get(emittedEvent.relatedOrderId!);
        if (mutated) {
          const currPersisted = parseWorkspace();
          if (currPersisted.statusOverrides[mutated.id] !== mutated.status) {
            writeWorkspace({
              ...currPersisted,
              statusOverrides: { ...currPersisted.statusOverrides, [mutated.id]: mutated.status },
            });
          }
        }
      }

      setSimState(nextSim);
      setSimStoreData({
        orders: simulatedOnlyOrders,
        customers: nextData.customers,
        products: nextData.products,
      });

      if (
        emittedEvent.type === 'NEW_ORDER' ||
        emittedEvent.type === 'ORDER_CANCELLED' ||
        emittedEvent.type === 'STOCK_WARNING'
      ) {
        const msg =
          localeRef.current === 'ar' ? emittedEvent.titleAr : emittedEvent.titleEn;
        toastRef.current(msg, emittedEvent.type === 'NEW_ORDER' ? 'success' : 'info');
      }

      if (!cancelled) {
        eventTimer = setTimeout(runStep, getNextDelayMs(prefs));
      }
    };

    // Quick initial step (750ms) when starting/resuming, then randomized [min, max] intervals
    const initialDelay = simRef.current.simState.metrics.eventsGenerated === 0 ? 750 : getNextDelayMs(persisted.simPrefs);
    eventTimer = setTimeout(runStep, initialDelay);

    const elapsedInterval = setInterval(() => {
      setSimState((prev) =>
        prev.status === 'running'
          ? {
              ...prev,
              metrics: { ...prev.metrics, elapsedSeconds: prev.metrics.elapsedSeconds + 1 },
            }
          : prev,
      );
    }, 1000);

    return () => {
      cancelled = true;
      if (eventTimer) clearTimeout(eventTimer);
      clearInterval(elapsedInterval);
    };
  }, [simState.status, persisted.simPrefs]);

  const startSimulation = useCallback(() => {
    setSimState((prev) => (prev.status === 'running' ? prev : { ...prev, status: 'running' }));
  }, []);

  const pauseSimulation = useCallback(() => {
    setSimState((prev) => (prev.status === 'running' ? { ...prev, status: 'paused' } : prev));
  }, []);

  const resumeSimulation = useCallback(() => {
    setSimState((prev) => (prev.status === 'paused' ? { ...prev, status: 'running' } : prev));
  }, []);

  const resetSimulation = useCallback(() => {
    setSimState(createInitialSimulationState());
    setSimStoreData({
      orders: [],
      customers: cloneBaseCustomers(),
      products: cloneBaseProducts(),
    });
    const curr = parseWorkspace();
    if (Object.keys(curr.statusOverrides).length > 0) {
      writeWorkspace({ ...curr, statusOverrides: {} });
    }
  }, []);

  const clearSimulationFeed = useCallback(() => {
    setSimState((prev) => ({ ...prev, events: [] }));
  }, []);

  const updateSimulationPrefs = useCallback((patch: Partial<SimulationPreferences>) => {
    const curr = parseWorkspace();
    writeWorkspace({
      ...curr,
      simPrefs: { ...curr.simPrefs, ...patch },
    });
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, sidebarCollapsed: !curr.sidebarCollapsed });
  }, []);

  const setOrderStatusOverride = useCallback((orderId: string, status: OrderStatus) => {
    const curr = parseWorkspace();
    writeWorkspace({
      ...curr,
      statusOverrides: { ...curr.statusOverrides, [orderId]: status },
    });
  }, []);

  const resetStatusOverrides = useCallback(() => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, statusOverrides: {} });
  }, []);

  const setInsightState = useCallback((id: string, state: InsightState) => {
    const curr = parseWorkspace();
    writeWorkspace({
      ...curr,
      insightStates: { ...curr.insightStates, [id]: state },
    });
  }, []);

  const setRfmThresholds = useCallback((rfmThresholds: RfmThresholds) => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, rfmThresholds });
  }, []);

  const resetRfmThresholds = useCallback(() => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, rfmThresholds: DEFAULT_RFM_THRESHOLDS });
  }, []);

  const setScenarioInputs = useCallback((scenarioInputs: ScenarioInputs) => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, scenarioInputs });
  }, []);

  const resetScenarioInputs = useCallback(() => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, scenarioInputs: DEFAULT_SCENARIO_INPUTS });
  }, []);

  const importCsvOrders = useCallback((newOrders: Order[]) => {
    const curr = parseWorkspace();
    const serialized: SerializedOrder[] = newOrders.map((o) => ({
      ...o,
      date: o.date.toISOString(),
    }));
    writeWorkspace({
      ...curr,
      importedOrders: [...serialized, ...curr.importedOrders],
    });
  }, []);

  const clearImportedOrders = useCallback(() => {
    const curr = parseWorkspace();
    writeWorkspace({ ...curr, importedOrders: [] });
  }, []);

  const openOnboarding = useCallback(() => {
    setOnboardingOpen(true);
  }, []);

  const closeOnboarding = useCallback((markSeen = true) => {
    setOnboardingOpen(false);
    if (markSeen) {
      const curr = parseWorkspace();
      writeWorkspace({ ...curr, onboardingSeen: true });
    }
  }, []);

  const resetWorkspace = useCallback(() => {
    setSimState(createInitialSimulationState());
    setSimStoreData({
      orders: [],
      customers: cloneBaseCustomers(),
      products: cloneBaseProducts(),
    });
    try {
      localStorage.removeItem('pulseboard-filters-v2');
      localStorage.removeItem(WORKSPACE_KEY);
    } catch {
      /* ignore */
    }
    cachedWorkspaceRaw = null;
    cachedWorkspace = DEFAULT_PERSISTED;
    window.dispatchEvent(new Event(WORKSPACE_EVENT));
    window.dispatchEvent(new Event('pulseboard-filters-change'));
  }, []);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      orders,
      customers: simStoreData.customers,
      productsCatalog: simStoreData.products,
      importedCount: persisted.importedOrders.length,
      sidebarCollapsed: persisted.sidebarCollapsed,
      statusOverrides: persisted.statusOverrides,
      insightStates: persisted.insightStates,
      rfmThresholds: persisted.rfmThresholds,
      scenarioInputs: persisted.scenarioInputs,
      onboardingOpen,
      onboardingSeen: persisted.onboardingSeen,
      simulation: simState,
      simulationPrefs: persisted.simPrefs,
      startSimulation,
      pauseSimulation,
      resumeSimulation,
      resetSimulation,
      clearSimulationFeed,
      updateSimulationPrefs,
      toggleSidebarCollapsed,
      setOrderStatusOverride,
      resetStatusOverrides,
      setInsightState,
      setRfmThresholds,
      resetRfmThresholds,
      setScenarioInputs,
      resetScenarioInputs,
      importCsvOrders,
      clearImportedOrders,
      openOnboarding,
      closeOnboarding,
      resetWorkspace,
    }),
    [
      orders,
      simStoreData.customers,
      simStoreData.products,
      persisted,
      onboardingOpen,
      simState,
      startSimulation,
      pauseSimulation,
      resumeSimulation,
      resetSimulation,
      clearSimulationFeed,
      updateSimulationPrefs,
      toggleSidebarCollapsed,
      setOrderStatusOverride,
      resetStatusOverrides,
      setInsightState,
      setRfmThresholds,
      resetRfmThresholds,
      setScenarioInputs,
      resetScenarioInputs,
      importCsvOrders,
      clearImportedOrders,
      openOnboarding,
      closeOnboarding,
      resetWorkspace,
    ],
  );

  return <WorkspaceCtx.Provider value={value}>{children}</WorkspaceCtx.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceCtx);
  if (!ctx) throw new Error('useWorkspace must be used inside WorkspaceProvider');
  return ctx;
}
