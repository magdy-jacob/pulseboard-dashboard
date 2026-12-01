'use client';

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore, ReactNode } from 'react';
import { isoDateInput, REFERENCE_NOW } from '@/lib/data';
import type { Category, Filters, OrderStatus, RangeKey } from '@/lib/types';

const STORAGE_KEY = 'pulseboard-filters-v2';
const FILTER_EVENT = 'pulseboard-filters-change';

const DEFAULT_END = isoDateInput(REFERENCE_NOW);
const DEFAULT_START = isoDateInput(new Date(REFERENCE_NOW.getTime() - 29 * 24 * 60 * 60 * 1000));

export const DEFAULT_FILTERS: Filters = {
  range: '30d',
  customStart: DEFAULT_START,
  customEnd: DEFAULT_END,
  category: 'All',
  status: 'All',
};

const VALID_RANGES = new Set<RangeKey>(['today', '7d', '30d', '90d', 'thisMonth', 'lastMonth', '12m', 'custom']);
const VALID_CATEGORIES = new Set<Category | 'All'>(['All', 'Electronics', 'Apparel', 'Home & Living', 'Beauty', 'Sports']);
const VALID_STATUSES = new Set<OrderStatus | 'All'>(['All', 'Delivered', 'Shipped', 'Processing', 'Cancelled']);

let cachedRaw: string | null = null;
let cachedParsed: Filters = DEFAULT_FILTERS;

function readFiltersSnapshot(): Filters {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = DEFAULT_FILTERS;
      return cachedParsed;
    }
    const obj = JSON.parse(raw) as Partial<Filters>;
    const parsed: Filters = {
      range: obj.range && VALID_RANGES.has(obj.range) ? obj.range : DEFAULT_FILTERS.range,
      customStart: typeof obj.customStart === 'string' && obj.customStart ? obj.customStart : DEFAULT_FILTERS.customStart,
      customEnd: typeof obj.customEnd === 'string' && obj.customEnd ? obj.customEnd : DEFAULT_FILTERS.customEnd,
      category: obj.category && VALID_CATEGORIES.has(obj.category) ? obj.category : 'All',
      status: obj.status && VALID_STATUSES.has(obj.status) ? obj.status : 'All',
    };
    cachedParsed = parsed;
    return parsed;
  } catch {
    return DEFAULT_FILTERS;
  }
}

function getServerSnapshot(): Filters {
  return DEFAULT_FILTERS;
}

function subscribe(cb: () => void) {
  window.addEventListener(FILTER_EVENT, cb);
  window.addEventListener('storage', cb);
  return () => {
    window.removeEventListener(FILTER_EVENT, cb);
    window.removeEventListener('storage', cb);
  };
}

function saveFilters(next: Filters) {
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedParsed = next;
    localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    /* ignore storage limits */
  }
  window.dispatchEvent(new Event(FILTER_EVENT));
}

interface FilterContextValue extends Filters {
  setRange: (r: RangeKey) => void;
  setCustomRange: (start: string, end: string) => void;
  setCategory: (c: Category | 'All') => void;
  setStatus: (s: OrderStatus | 'All') => void;
  resetFilters: () => void;
}

const Ctx = createContext<FilterContextValue | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const state = useSyncExternalStore(subscribe, readFiltersSnapshot, getServerSnapshot);

  const setRange = useCallback((range: RangeKey) => {
    saveFilters({ ...readFiltersSnapshot(), range });
  }, []);

  const setCustomRange = useCallback((customStart: string, customEnd: string) => {
    saveFilters({ ...readFiltersSnapshot(), range: 'custom', customStart, customEnd });
  }, []);

  const setCategory = useCallback((category: Category | 'All') => {
    saveFilters({ ...readFiltersSnapshot(), category });
  }, []);

  const setStatus = useCallback((status: OrderStatus | 'All') => {
    saveFilters({ ...readFiltersSnapshot(), status });
  }, []);

  const resetFilters = useCallback(() => {
    saveFilters(DEFAULT_FILTERS);
  }, []);

  const value = useMemo<FilterContextValue>(
    () => ({
      ...state,
      setRange,
      setCustomRange,
      setCategory,
      setStatus,
      resetFilters,
    }),
    [state, setRange, setCustomRange, setCategory, setStatus, resetFilters],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFilters(): FilterContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useFilters outside FilterProvider');
  return v;
}
