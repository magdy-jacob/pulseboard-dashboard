'use client';

import { createContext, useCallback, useContext, useMemo, useState, useSyncExternalStore, ReactNode } from 'react';
import { ORDERS } from '@/lib/data';
import { DEFAULT_RFM_THRESHOLDS, DEFAULT_SCENARIO_INPUTS } from '@/lib/analytics';
import type {
  InsightState,
  Order,
  OrderStatus,
  RfmThresholds,
  ScenarioInputs,
} from '@/lib/types';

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
}

const DEFAULT_PERSISTED: PersistedWorkspace = {
  sidebarCollapsed: false,
  statusOverrides: {},
  insightStates: {},
  rfmThresholds: DEFAULT_RFM_THRESHOLDS,
  scenarioInputs: DEFAULT_SCENARIO_INPUTS,
  importedOrders: [],
  onboardingSeen: false,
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

interface WorkspaceContextValue {
  orders: Order[];
  importedCount: number;
  sidebarCollapsed: boolean;
  statusOverrides: Record<string, OrderStatus>;
  insightStates: Record<string, InsightState>;
  rfmThresholds: RfmThresholds;
  scenarioInputs: ScenarioInputs;
  onboardingOpen: boolean;
  onboardingSeen: boolean;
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
  const [onboardingOpen, setOnboardingOpen] = useState(false);

  const orders = useMemo<Order[]>(() => {
    const imported: Order[] = persisted.importedOrders
      .map((raw) => {
        const d = new Date(raw.date);
        if (Number.isNaN(d.getTime())) return null;
        return { ...raw, date: d, isImported: true } as Order;
      })
      .filter((x): x is Order => x !== null);

    const combined = [...imported, ...ORDERS];
    return combined
      .map((o) => ({
        ...o,
        status: persisted.statusOverrides[o.id] ?? o.status,
      }))
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }, [persisted.importedOrders, persisted.statusOverrides]);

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
      importedCount: persisted.importedOrders.length,
      sidebarCollapsed: persisted.sidebarCollapsed,
      statusOverrides: persisted.statusOverrides,
      insightStates: persisted.insightStates,
      rfmThresholds: persisted.rfmThresholds,
      scenarioInputs: persisted.scenarioInputs,
      onboardingOpen,
      onboardingSeen: persisted.onboardingSeen,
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
      persisted,
      onboardingOpen,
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
