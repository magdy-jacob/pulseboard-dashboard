'use client';

import { createContext, useContext, useMemo, useState, ReactNode } from 'react';
import { Filters, RangeKey, Category, OrderStatus } from '@/lib/data';

interface FilterState extends Filters {
  setRange: (r: RangeKey) => void;
  setCategory: (c: Category | 'All') => void;
  setStatus: (s: OrderStatus | 'All') => void;
}

const Ctx = createContext<FilterState | null>(null);

export function FilterProvider({ children }: { children: ReactNode }) {
  const [range, setRange] = useState<RangeKey>('30d');
  const [category, setCategory] = useState<Category | 'All'>('All');
  const [status, setStatus] = useState<OrderStatus | 'All'>('All');
  const value = useMemo(
    () => ({ range, category, status, setRange, setCategory, setStatus }),
    [range, category, status],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFilters(): FilterState {
  const v = useContext(Ctx);
  if (!v) throw new Error('useFilters outside FilterProvider');
  return v;
}
