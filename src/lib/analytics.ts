import {
  CATEGORIES,
  CUSTOMERS,
  DAY_MS,
  PAYMENT_METHODS,
  PRODUCTS_CATALOG,
  REFERENCE_NOW,
  SALES_CHANNELS,
} from './data';
import { Locale } from './translations';
import type {
  Category,
  CustomerProfile,
  CustomerRecord,
  Filters,
  ForecastHorizon,
  ForecastPoint,
  ForecastResult,
  Insight,
  Kpi,
  KpiKey,
  Order,
  PaymentMethod,
  PeriodComparisonMetric,
  ProductCatalogItem,
  ProductOpportunity,
  ProductPerformance,
  RfmSegmentKey,
  RfmSegmentSummary,
  RfmThresholds,
  SalesChannel,
  ScenarioInputs,
  ScenarioOutputs,
  SparkPoint,
  StorePerformanceScore,
  WhatChangedSummary,
} from './types';

export interface PeriodBounds {
  start: number;
  end: number;
  prevStart: number;
  prevEnd: number;
  days: number;
}

export function getPeriodBounds(f: Filters): PeriodBounds {
  const end = REFERENCE_NOW.getTime();
  let start = end - 30 * DAY_MS;

  if (f.range === 'today') {
    start = Date.UTC(REFERENCE_NOW.getUTCFullYear(), REFERENCE_NOW.getUTCMonth(), REFERENCE_NOW.getUTCDate());
  } else if (f.range === '7d') {
    start = end - 7 * DAY_MS;
  } else if (f.range === '30d') {
    start = end - 30 * DAY_MS;
  } else if (f.range === '90d') {
    start = end - 90 * DAY_MS;
  } else if (f.range === '12m') {
    start = end - 365 * DAY_MS;
  } else if (f.range === 'thisMonth') {
    start = Date.UTC(REFERENCE_NOW.getUTCFullYear(), REFERENCE_NOW.getUTCMonth(), 1);
  } else if (f.range === 'lastMonth') {
    const firstThis = Date.UTC(REFERENCE_NOW.getUTCFullYear(), REFERENCE_NOW.getUTCMonth(), 1);
    const firstPrev = Date.UTC(REFERENCE_NOW.getUTCFullYear(), REFERENCE_NOW.getUTCMonth() - 1, 1);
    const span = Math.max(DAY_MS, firstThis - firstPrev);
    return {
      start: firstPrev,
      end: firstThis - 1,
      prevStart: firstPrev - span,
      prevEnd: firstPrev - 1,
      days: Math.max(1, Math.round(span / DAY_MS)),
    };
  } else if (f.range === 'custom' && f.customStart && f.customEnd) {
    const cs = new Date(`${f.customStart}T00:00:00Z`).getTime();
    const ce = new Date(`${f.customEnd}T23:59:59Z`).getTime();
    if (!Number.isNaN(cs) && !Number.isNaN(ce) && ce >= cs) {
      const span = Math.max(DAY_MS, ce - cs + 1000);
      return {
        start: cs,
        end: ce,
        prevStart: cs - span,
        prevEnd: cs - 1,
        days: Math.max(1, Math.round(span / DAY_MS)),
      };
    }
  }

  const span = Math.max(DAY_MS, end - start);
  return {
    start,
    end,
    prevStart: start - span,
    prevEnd: start - 1,
    days: Math.max(1, Math.round(span / DAY_MS)),
  };
}

export function filterOrders(orders: Order[], f: Filters): Order[] {
  const { start, end } = getPeriodBounds(f);
  return orders.filter((o) => {
    const t = o.date.getTime();
    return (
      t >= start &&
      t <= end &&
      (f.category === 'All' || o.category === f.category) &&
      (f.status === 'All' || o.status === f.status)
    );
  });
}

export function previousPeriodOrders(orders: Order[], f: Filters): Order[] {
  const { prevStart, prevEnd } = getPeriodBounds(f);
  return orders.filter((o) => {
    const t = o.date.getTime();
    return (
      t >= prevStart &&
      t <= prevEnd &&
      (f.category === 'All' || o.category === f.category) &&
      (f.status === 'All' || o.status === f.status)
    );
  });
}

function buildPriorOrderLookup(allOrders: Order[]): Map<string, number> {
  const earliest = new Map<string, number>();
  for (const o of allOrders) {
    const t = o.date.getTime();
    const curr = earliest.get(o.customerId);
    if (curr === undefined || t < curr) earliest.set(o.customerId, t);
  }
  return earliest;
}

function computeReturningCustomerRate(periodOrders: Order[], allOrders: Order[], periodStart: number): number {
  if (!periodOrders.length) return 0;
  const earliestMap = buildPriorOrderLookup(allOrders);
  const custInPeriod = new Map<string, number>();
  for (const o of periodOrders) {
    custInPeriod.set(o.customerId, (custInPeriod.get(o.customerId) ?? 0) + 1);
  }
  let returning = 0;
  for (const [cid, countInPeriod] of custInPeriod.entries()) {
    const firstTime = earliestMap.get(cid);
    if (countInPeriod > 1 || (firstTime !== undefined && firstTime < periodStart)) {
      returning += 1;
    }
  }
  return custInPeriod.size ? (returning / custInPeriod.size) * 100 : 0;
}

export function computeKpis(
  current: Order[],
  previous: Order[],
  filters: Filters,
  allOrders: Order[],
  locale: Locale = 'en',
): Kpi[] {
  const bounds = getPeriodBounds(filters);
  const activeCurrent = current.filter((o) => o.status !== 'Cancelled');
  const activePrev = previous.filter((o) => o.status !== 'Cancelled');

  const revenue = activeCurrent.reduce((s, o) => s + o.amount, 0);
  const prevRevenue = activePrev.reduce((s, o) => s + o.amount, 0);
  const count = current.length;
  const prevCount = previous.length;
  const aov = activeCurrent.length ? revenue / activeCurrent.length : 0;
  const prevAov = activePrev.length ? prevRevenue / activePrev.length : 0;

  const customers = new Set(current.map((o) => o.customerId)).size;
  const prevCustomers = new Set(previous.map((o) => o.customerId)).size;

  const cancelRate = count ? (current.filter((o) => o.status === 'Cancelled').length / count) * 100 : 0;
  const prevCancelRate = prevCount
    ? (previous.filter((o) => o.status === 'Cancelled').length / prevCount) * 100
    : 0;

  const returningRate = computeReturningCustomerRate(current, allOrders, bounds.start);
  const prevReturningRate = computeReturningCustomerRate(previous, allOrders, bounds.prevStart);

  const pct = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : null);
  const ppDiff = (a: number, b: number) => (previous.length > 0 ? a - b : null);

  const sliceCount = 10;
  const spanMs = Math.max(DAY_MS, bounds.end - bounds.start);
  const bucketMs = spanMs / sliceCount;
  const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US';
  const earliestMap = buildPriorOrderLookup(allOrders);

  const buckets = Array.from({ length: sliceCount }, (_, i) => {
    const mid = new Date(bounds.start + (i + 0.5) * bucketMs);
    return {
      label: mid.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      revenue: 0,
      orders: 0,
      cancelled: 0,
      customers: new Set<string>(),
      returning: new Set<string>(),
    };
  });

  for (const o of current) {
    const idx = Math.min(sliceCount - 1, Math.max(0, Math.floor((o.date.getTime() - bounds.start) / bucketMs)));
    if (o.status !== 'Cancelled') {
      buckets[idx].revenue += o.amount;
    }
    buckets[idx].orders += 1;
    if (o.status === 'Cancelled') buckets[idx].cancelled += 1;
    buckets[idx].customers.add(o.customerId);
    const first = earliestMap.get(o.customerId);
    if (first !== undefined && first < o.date.getTime()) {
      buckets[idx].returning.add(o.customerId);
    }
  }

  const spark = (fn: (b: (typeof buckets)[number]) => number): SparkPoint[] =>
    buckets.map((b) => ({ label: b.label, value: Math.round(fn(b) * 10) / 10 }));

  return [
    {
      label: 'Total revenue',
      value: revenue,
      previousValue: prevRevenue,
      format: 'currency',
      change: pct(revenue, prevRevenue),
      sparkline: spark((b) => b.revenue),
    },
    {
      label: 'Orders',
      value: count,
      previousValue: prevCount,
      format: 'number',
      change: pct(count, prevCount),
      sparkline: spark((b) => b.orders),
    },
    {
      label: 'Avg. order value',
      value: aov,
      previousValue: prevAov,
      format: 'currency',
      change: pct(aov, prevAov),
      sparkline: spark((b) => (b.orders ? b.revenue / b.orders : 0)),
    },
    {
      label: 'Customers',
      value: customers,
      previousValue: prevCustomers,
      format: 'number',
      change: pct(customers, prevCustomers),
      sparkline: spark((b) => b.customers.size),
    },
    {
      label: 'Cancellation rate',
      value: cancelRate,
      previousValue: prevCancelRate,
      format: 'percent',
      change: ppDiff(cancelRate, prevCancelRate),
      sparkline: spark((b) => (b.orders ? (b.cancelled / b.orders) * 100 : 0)),
      invertTrend: true,
    },
    {
      label: 'Returning rate',
      value: returningRate,
      previousValue: prevReturningRate,
      format: 'percent',
      change: ppDiff(returningRate, prevReturningRate),
      sparkline: spark((b) => (b.customers.size ? (b.returning.size / b.customers.size) * 100 : 0)),
    },
  ];
}

export function computeStorePerformanceScore(kpis: Kpi[], locale: Locale = 'en'): StorePerformanceScore {
  const byKey = new Map<KpiKey, Kpi>(kpis.map((k) => [k.label, k]));
  const rev = byKey.get('Total revenue');
  const ord = byKey.get('Orders');
  const aov = byKey.get('Avg. order value');
  const can = byKey.get('Cancellation rate');
  const ret = byKey.get('Returning rate');

  const clamp = (n: number) => Math.max(0, Math.min(100, Math.round(n)));

  // Transparent deterministic scoring formulas:
  const revGrowthVal = rev?.change ?? 0;
  const revScore = clamp(65 + revGrowthVal * 1.4);

  const ordGrowthVal = ord?.change ?? 0;
  const ordScore = clamp(65 + ordGrowthVal * 1.4);

  // Target cancellation <= 5% -> 100 pts, 20%+ -> 20 pts
  const cancelVal = can?.value ?? 0;
  const cancelScore = clamp(100 - Math.max(0, cancelVal - 4) * 5);

  // Returning rate target 55% -> 100 pts
  const retVal = ret?.value ?? 0;
  const retScore = clamp((retVal / 55) * 100);

  // AOV growth + baseline health >= $90
  const aovVal = aov?.value ?? 0;
  const aovGrowth = aov?.change ?? 0;
  const aovScore = clamp(Math.min(85, (aovVal / 120) * 80) + 15 + aovGrowth * 0.8);

  const dimensions: StorePerformanceScore['dimensions'] = [
    {
      key: 'revenueGrowth',
      score: revScore,
      weight: 0.28,
      weightedContribution: Math.round(revScore * 0.28 * 10) / 10,
      actualLabel: `${revGrowthVal >= 0 ? '+' : ''}${revGrowthVal.toFixed(1)}%`,
      targetLabel: '+15.0%',
    },
    {
      key: 'orderGrowth',
      score: ordScore,
      weight: 0.22,
      weightedContribution: Math.round(ordScore * 0.22 * 10) / 10,
      actualLabel: `${ordGrowthVal >= 0 ? '+' : ''}${ordGrowthVal.toFixed(1)}%`,
      targetLabel: '+12.0%',
    },
    {
      key: 'cancellationControl',
      score: cancelScore,
      weight: 0.2,
      weightedContribution: Math.round(cancelScore * 0.2 * 10) / 10,
      actualLabel: `${cancelVal.toFixed(1)}%`,
      targetLabel: '≤ 5.0%',
    },
    {
      key: 'returningRate',
      score: retScore,
      weight: 0.18,
      weightedContribution: Math.round(retScore * 0.18 * 10) / 10,
      actualLabel: `${retVal.toFixed(1)}%`,
      targetLabel: '55.0%',
    },
    {
      key: 'aovHealth',
      score: aovScore,
      weight: 0.12,
      weightedContribution: Math.round(aovScore * 0.12 * 10) / 10,
      actualLabel: `$${Math.round(aovVal)}`,
      targetLabel: '$120+',
    },
  ];

  const overall = clamp(dimensions.reduce((s, d) => s + d.weightedContribution, 0));
  const grade: StorePerformanceScore['grade'] =
    overall >= 85 ? 'A' : overall >= 70 ? 'B' : overall >= 55 ? 'C' : 'D';

  const opportunities: string[] = [];
  if (cancelVal > 8) {
    opportunities.push(
      locale === 'ar'
        ? `خفض معدل الإلغاء من ${cancelVal.toFixed(1)}% إلى أقل من 6% يرفع تقييم الاستقرار التشغيلي.`
        : `Reducing cancellation rate from ${cancelVal.toFixed(1)}% toward 5% improves operational reliability.`,
    );
  }
  if (retVal < 40) {
    opportunities.push(
      locale === 'ar'
        ? `نسبة العملاء العائدين (${retVal.toFixed(1)}%) أقل من المستهدف (55%)؛ ركّز على شريحة العملاء الواعدين.`
        : `Returning customer rate (${retVal.toFixed(1)}%) sits below the 55% benchmark; target Promising & At Risk cohorts.`,
    );
  }
  if (revGrowthVal < 5) {
    opportunities.push(
      locale === 'ar'
        ? `تباطؤ نمو الإيرادات (${revGrowthVal.toFixed(1)}%)؛ راجع الفئات ذات الهامش المرتفع لتعزيز الحجم.`
        : `Revenue momentum (${revGrowthVal.toFixed(1)}%) has room to accelerate via top-margin electronics and apparel bundles.`,
    );
  }
  if (opportunities.length === 0) {
    opportunities.push(
      locale === 'ar'
        ? 'الأداء العام متوازن؛ راقب مستويات المخزون للمنتجات سريعة الدوران للحفاظ على الزخم.'
        : 'Core dimensions are healthy; monitor fast-moving inventory SKUs to protect fulfillment speed.',
    );
  }

  return { overall, grade, dimensions, opportunities };
}

export type Granularity = 'daily' | 'weekly' | 'monthly';

export interface TimePoint {
  label: string;
  revenue: number;
  orders: number;
}

export function revenueOverTime(
  orders: Order[],
  filters: Filters,
  locale: Locale = 'en',
  granularity?: Granularity,
): TimePoint[] {
  const bounds = getPeriodBounds(filters);
  const mode: Granularity =
    granularity ?? (bounds.days > 140 ? 'monthly' : bounds.days > 45 ? 'weekly' : 'daily');
  const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US';
  const buckets = new Map<string, TimePoint & { sort: number }>();

  if (mode === 'monthly') {
    const startD = new Date(bounds.start);
    const endD = new Date(bounds.end);
    const cursor = new Date(Date.UTC(startD.getUTCFullYear(), startD.getUTCMonth(), 1));
    while (cursor.getTime() <= endD.getTime()) {
      const key = `${cursor.getUTCFullYear()}-${cursor.getUTCMonth()}`;
      buckets.set(key, {
        label: cursor.toLocaleDateString(dateLocale, { month: 'short', year: '2-digit', timeZone: 'UTC' }),
        revenue: 0,
        orders: 0,
        sort: cursor.getTime(),
      });
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
    for (const o of orders) {
      const key = `${o.date.getUTCFullYear()}-${o.date.getUTCMonth()}`;
      const b = buckets.get(key);
      if (b) {
        if (o.status !== 'Cancelled') b.revenue += o.amount;
        b.orders += 1;
      }
    }
  } else if (mode === 'weekly') {
    const weekMs = 7 * DAY_MS;
    const count = Math.max(1, Math.ceil((bounds.end - bounds.start) / weekMs));
    for (let i = 0; i < count; i++) {
      const wStart = new Date(bounds.start + i * weekMs);
      const key = String(i);
      buckets.set(key, {
        label: wStart.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        revenue: 0,
        orders: 0,
        sort: wStart.getTime(),
      });
    }
    for (const o of orders) {
      const idx = Math.min(count - 1, Math.max(0, Math.floor((o.date.getTime() - bounds.start) / weekMs)));
      const b = buckets.get(String(idx));
      if (b) {
        if (o.status !== 'Cancelled') b.revenue += o.amount;
        b.orders += 1;
      }
    }
  } else {
    const dayCount = Math.min(90, Math.max(1, bounds.days));
    for (let i = dayCount - 1; i >= 0; i--) {
      const d = new Date(bounds.end - i * DAY_MS);
      const key = d.toISOString().slice(0, 10);
      buckets.set(key, {
        label: d.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        revenue: 0,
        orders: 0,
        sort: d.getTime(),
      });
    }
    for (const o of orders) {
      const key = o.date.toISOString().slice(0, 10);
      const b = buckets.get(key);
      if (b) {
        if (o.status !== 'Cancelled') b.revenue += o.amount;
        b.orders += 1;
      }
    }
  }

  return [...buckets.values()]
    .sort((a, b) => a.sort - b.sort)
    .map(({ label, revenue, orders: n }) => ({ label, revenue: Math.round(revenue), orders: n }));
}

export interface CategoryPoint {
  category: Category;
  revenue: number;
  orders: number;
}

export function revenueByCategory(orders: Order[]): CategoryPoint[] {
  const revMap = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]));
  const cntMap = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]));
  for (const o of orders) {
    if (o.status !== 'Cancelled') {
      revMap.set(o.category, (revMap.get(o.category) ?? 0) + o.amount);
    }
    cntMap.set(o.category, (cntMap.get(o.category) ?? 0) + 1);
  }
  return CATEGORIES.map((c) => ({
    category: c,
    revenue: Math.round(revMap.get(c) ?? 0),
    orders: cntMap.get(c) ?? 0,
  }));
}

export function revenueByPaymentMethod(orders: Order[]): { method: PaymentMethod; revenue: number; orders: number }[] {
  const map = new Map<PaymentMethod, { revenue: number; orders: number }>(
    PAYMENT_METHODS.map((m) => [m, { revenue: 0, orders: 0 }]),
  );
  for (const o of orders) {
    const entry = map.get(o.paymentMethod) ?? { revenue: 0, orders: 0 };
    if (o.status !== 'Cancelled') entry.revenue += o.amount;
    entry.orders += 1;
    map.set(o.paymentMethod, entry);
  }
  return PAYMENT_METHODS.map((method) => ({
    method,
    revenue: Math.round(map.get(method)?.revenue ?? 0),
    orders: map.get(method)?.orders ?? 0,
  })).sort((a, b) => b.revenue - a.revenue);
}

export function revenueBySalesChannel(orders: Order[]): { channel: SalesChannel; revenue: number; orders: number }[] {
  const map = new Map<SalesChannel, { revenue: number; orders: number }>(
    SALES_CHANNELS.map((c) => [c, { revenue: 0, orders: 0 }]),
  );
  for (const o of orders) {
    const entry = map.get(o.salesChannel) ?? { revenue: 0, orders: 0 };
    if (o.status !== 'Cancelled') entry.revenue += o.amount;
    entry.orders += 1;
    map.set(o.salesChannel, entry);
  }
  return SALES_CHANNELS.map((channel) => ({
    channel,
    revenue: Math.round(map.get(channel)?.revenue ?? 0),
    orders: map.get(channel)?.orders ?? 0,
  })).sort((a, b) => b.revenue - a.revenue);
}

export interface CountryTotal {
  country: string;
  revenue: number;
  orders: number;
}

export function revenueByCountry(orders: Order[], n = 4): CountryTotal[] {
  const map = new Map<string, CountryTotal>();
  for (const o of orders) {
    const curr = map.get(o.country) ?? { country: o.country, revenue: 0, orders: 0 };
    if (o.status !== 'Cancelled') curr.revenue += o.amount;
    curr.orders += 1;
    map.set(o.country, curr);
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

export interface ProductTotal {
  product: string;
  category: Category;
  revenue: number;
  units: number;
}

export function topProducts(orders: Order[], n = 5): ProductTotal[] {
  const map = new Map<string, ProductTotal>();
  for (const o of orders) {
    if (o.status === 'Cancelled') continue;
    for (const item of o.items) {
      const p = map.get(item.product) ?? {
        product: item.product,
        category: item.category,
        revenue: 0,
        units: 0,
      };
      p.revenue += item.lineTotal;
      p.units += item.quantity;
      map.set(item.product, p);
    }
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

export function weeklyRevenue(orders: Order[]): number[] {
  const out = new Array(7).fill(0);
  for (let i = 6; i >= 0; i--) {
    const from = new Date(REFERENCE_NOW.getTime() - i * DAY_MS);
    const key = from.toISOString().slice(0, 10);
    for (const o of orders) {
      if (o.status !== 'Cancelled' && o.date.toISOString().slice(0, 10) === key) out[6 - i] += o.amount;
    }
  }
  return out.map((v) => Math.round(v));
}

// ==========================================
// PHASE TWO: CUSTOMER INTELLIGENCE & RFM
// ==========================================

export const DEFAULT_RFM_THRESHOLDS: RfmThresholds = {
  recentDaysHot: 30,
  recentDaysWarm: 75,
  recentDaysCool: 150,
  freqHigh: 4,
  freqMid: 2,
  monetaryHigh: 450,
  monetaryMid: 180,
};

function scoreRecency(days: number, th: RfmThresholds): number {
  if (days <= th.recentDaysHot / 2) return 5;
  if (days <= th.recentDaysHot) return 4;
  if (days <= th.recentDaysWarm) return 3;
  if (days <= th.recentDaysCool) return 2;
  return 1;
}

function scoreFrequency(count: number, th: RfmThresholds): number {
  if (count >= th.freqHigh + 1) return 5;
  if (count >= th.freqHigh) return 4;
  if (count >= th.freqMid + 1) return 3;
  if (count >= th.freqMid) return 2;
  return 1;
}

function scoreMonetary(spent: number, th: RfmThresholds): number {
  if (spent >= th.monetaryHigh * 1.5) return 5;
  if (spent >= th.monetaryHigh) return 4;
  if (spent >= th.monetaryMid * 1.35) return 3;
  if (spent >= th.monetaryMid) return 2;
  return 1;
}

function classifyRfmSegment(r: number, f: number, m: number): RfmSegmentKey {
  if (r >= 4 && f >= 4 && m >= 4) return 'Champions';
  if (r >= 3 && f >= 3 && m >= 3) return 'Loyal Customers';
  if (r >= 4 && f >= 2) return 'Potential Loyalists';
  if (r >= 4 && f === 1) return 'New Customers';
  if (r === 3 && f <= 2) return 'Promising Customers';
  if (r <= 2 && f >= 4 && m >= 4) return 'Cannot Lose Them';
  if (r === 2 && f >= 2) return 'At Risk';
  if (r <= 2 && f <= 2 && m >= 2) return 'Hibernating';
  return 'Lost Customers';
}

export const RFM_SEGMENTS_ORDER: RfmSegmentKey[] = [
  'Champions',
  'Loyal Customers',
  'Potential Loyalists',
  'New Customers',
  'Promising Customers',
  'At Risk',
  'Cannot Lose Them',
  'Hibernating',
  'Lost Customers',
];

export function computeCustomerProfiles(
  allOrders: Order[],
  thresholds: RfmThresholds = DEFAULT_RFM_THRESHOLDS,
  extraCustomerRecords: CustomerRecord[] = [],
): CustomerProfile[] {
  const byCustomer = new Map<string, Order[]>();
  const extraCustomers = new Map<string, { id: string; name: string; email: string; country: string }>();

  for (const c of CUSTOMERS) {
    extraCustomers.set(c.id, c);
  }
  for (const c of extraCustomerRecords) {
    extraCustomers.set(c.id, c);
  }
  for (const o of allOrders) {
    const list = byCustomer.get(o.customerId) ?? [];
    list.push(o);
    byCustomer.set(o.customerId, list);
    if (!extraCustomers.has(o.customerId)) {
      extraCustomers.set(o.customerId, {
        id: o.customerId,
        name: o.customer,
        email: o.email,
        country: o.country,
      });
    }
  }

  const profiles: CustomerProfile[] = [];
  for (const cust of extraCustomers.values()) {
    const orders = (byCustomer.get(cust.id) ?? []).slice().sort((a, b) => b.date.getTime() - a.date.getTime());
    if (orders.length === 0) continue;

    const totalOrders = orders.length;
    const deliveredOrders = orders.filter((o) => o.status === 'Delivered').length;
    const cancelledOrders = orders.filter((o) => o.status === 'Cancelled').length;
    const totalSpent = orders.reduce((s, o) => s + (o.status === 'Cancelled' ? 0 : o.amount), 0);
    const activeCount = Math.max(1, totalOrders - cancelledOrders);
    const avgOrderValue = totalSpent / activeCount;
    const lastPurchase = orders[0]?.date ?? null;
    const firstPurchase = orders[orders.length - 1]?.date ?? null;
    const recencyDays = lastPurchase
      ? Math.max(0, Math.floor((REFERENCE_NOW.getTime() - lastPurchase.getTime()) / DAY_MS))
      : 365;

    const rScore = scoreRecency(recencyDays, thresholds);
    const fScore = scoreFrequency(totalOrders, thresholds);
    const mScore = scoreMonetary(totalSpent, thresholds);
    const segment = classifyRfmSegment(rScore, fScore, mScore);

    const status: CustomerProfile['status'] =
      recencyDays <= thresholds.recentDaysWarm
        ? 'Active'
        : recencyDays <= thresholds.recentDaysCool
          ? 'At Risk'
          : 'Inactive';

    const catCount = new Map<Category, number>();
    for (const o of orders) {
      catCount.set(o.category, (catCount.get(o.category) ?? 0) + 1);
    }
    let favoriteCategory: Category = orders[0].category;
    let bestCatCount = 0;
    for (const [cat, cnt] of catCount.entries()) {
      if (cnt > bestCatCount) {
        bestCatCount = cnt;
        favoriteCategory = cat;
      }
    }

    profiles.push({
      id: cust.id,
      name: cust.name,
      email: cust.email,
      country: cust.country,
      totalOrders,
      deliveredOrders,
      cancelledOrders,
      totalSpent: Math.round(totalSpent * 100) / 100,
      avgOrderValue: Math.round(avgOrderValue * 100) / 100,
      firstPurchase,
      lastPurchase,
      recencyDays,
      rScore,
      fScore,
      mScore,
      segment,
      status,
      favoriteCategory,
      orders,
    });
  }

  return profiles.sort((a, b) => b.totalSpent - a.totalSpent);
}

export function computeRfmSummaries(profiles: CustomerProfile[]): RfmSegmentSummary[] {
  const totalRevenue = profiles.reduce((s, p) => s + p.totalSpent, 0) || 1;
  return RFM_SEGMENTS_ORDER.map((segment) => {
    const group = profiles.filter((p) => p.segment === segment);
    const revenue = group.reduce((s, p) => s + p.totalSpent, 0);
    return {
      segment,
      count: group.length,
      revenue: Math.round(revenue),
      revenueShare: Math.round((revenue / totalRevenue) * 1000) / 10,
      avgLtv: group.length ? Math.round(revenue / group.length) : 0,
    };
  });
}

// ==========================================
// PHASE THREE: PRODUCT & INVENTORY INTELLIGENCE
// ==========================================

export function computeProductPerformance(
  currentOrders: Order[],
  previousOrders: Order[],
  periodDays: number,
  productsCatalog: ProductCatalogItem[] = PRODUCTS_CATALOG,
): ProductPerformance[] {
  const days = Math.max(1, periodDays);
  const currMap = new Map<string, { units: number; cancelledUnits: number; revenue: number; cost: number }>();
  const prevMap = new Map<string, number>();

  for (const o of currentOrders) {
    for (const item of o.items) {
      const entry = currMap.get(item.sku) ?? { units: 0, cancelledUnits: 0, revenue: 0, cost: 0 };
      if (o.status === 'Cancelled') {
        entry.cancelledUnits += item.quantity;
      } else {
        entry.units += item.quantity;
        entry.revenue += item.lineTotal;
        entry.cost += item.unitCost * item.quantity;
      }
      currMap.set(item.sku, entry);
    }
  }

  for (const o of previousOrders) {
    if (o.status === 'Cancelled') continue;
    for (const item of o.items) {
      prevMap.set(item.sku, (prevMap.get(item.sku) ?? 0) + item.lineTotal);
    }
  }

  return productsCatalog.map((p) => {
    const c = currMap.get(p.sku) ?? { units: 0, cancelledUnits: 0, revenue: 0, cost: 0 };
    const prevRev = prevMap.get(p.sku) ?? 0;
    const revenue = Math.round(c.revenue * 100) / 100;
    const totalCost = Math.round(c.cost * 100) / 100;
    const profit = Math.round((revenue - totalCost) * 100) / 100;
    const profitMargin = revenue > 0 ? Math.round((profit / revenue) * 1000) / 10 : Math.round(((p.price - p.cost) / p.price) * 1000) / 10;

    const avgDailySales = Math.round((c.units / days) * 100) / 100;
    const daysUntilStockout = avgDailySales > 0 ? Math.round(p.stockQuantity / avgDailySales) : null;
    const inventoryTurnover = p.stockQuantity > 0 ? Math.round((c.units / p.stockQuantity) * 100) / 100 : c.units;

    const stockStatus: ProductPerformance['stockStatus'] =
      p.stockQuantity <= Math.ceil(p.reorderPoint * 0.65) || (daysUntilStockout !== null && daysUntilStockout <= 14)
        ? 'Critical'
        : p.stockQuantity <= p.reorderPoint || (daysUntilStockout !== null && daysUntilStockout <= 30)
          ? 'Low Stock'
          : p.stockQuantity >= p.reorderPoint * 4 && avgDailySales < 0.25
            ? 'Overstocked'
            : 'Healthy';

    const velocity: ProductPerformance['velocity'] =
      avgDailySales >= 0.45 ? 'Fast' : avgDailySales >= 0.18 ? 'Steady' : 'Slow';

    const trendPct = prevRev > 0 ? Math.round(((revenue - prevRev) / prevRev) * 1000) / 10 : null;

    return {
      sku: p.sku,
      name: p.name,
      category: p.category,
      price: p.price,
      cost: p.cost,
      unitsSold: c.units,
      cancelledUnits: c.cancelledUnits,
      revenue,
      totalCost,
      profit,
      profitMargin,
      stockQuantity: p.stockQuantity,
      reorderPoint: p.reorderPoint,
      avgDailySales,
      daysUntilStockout,
      inventoryTurnover,
      stockStatus,
      velocity,
      trendPct,
    };
  }).sort((a, b) => b.revenue - a.revenue);
}

export function computeProductOpportunities(products: ProductPerformance[], locale: Locale = 'en'): ProductOpportunity[] {
  const out: ProductOpportunity[] = [];

  for (const p of products) {
    if (p.stockStatus === 'Critical' || p.stockStatus === 'Low Stock') {
      out.push({
        id: `opp-stock-${p.sku}`,
        sku: p.sku,
        productName: p.name,
        type: 'lowStock',
        metricValue: `${p.stockQuantity} ${locale === 'ar' ? 'قطعة متبقية' : 'units left'}`,
        supportingDetail:
          p.daysUntilStockout !== null
            ? locale === 'ar'
              ? `نفاد متوقع خلال ${p.daysUntilStockout} يوماً بمعدل بيع ${p.avgDailySales}/يوم`
              : `Est. ${p.daysUntilStockout} days until stockout at ${p.avgDailySales}/day`
            : locale === 'ar'
              ? `أقل من نقطة إعادة الطلب (${p.reorderPoint})`
              : `Below reorder threshold (${p.reorderPoint} units)`,
      });
    }
    if (p.trendPct !== null && p.trendPct >= 20 && p.unitsSold >= 2) {
      out.push({
        id: `opp-surge-${p.sku}`,
        sku: p.sku,
        productName: p.name,
        type: 'surge',
        metricValue: `+${p.trendPct}%`,
        supportingDetail:
          locale === 'ar'
            ? `${p.unitsSold} وحدة مباعة بإيراد ${Math.round(p.revenue)} $`
            : `${p.unitsSold} units sold generating $${Math.round(p.revenue)}`,
      });
    }
    if (p.trendPct !== null && p.trendPct <= -20) {
      out.push({
        id: `opp-decline-${p.sku}`,
        sku: p.sku,
        productName: p.name,
        type: 'decline',
        metricValue: `${p.trendPct}%`,
        supportingDetail:
          locale === 'ar'
            ? `انخفاض المبيعات مقارنة بالفترة السابقة`
            : `Revenue decreased vs previous matching period`,
      });
    }
    if (p.cancelledUnits >= 2 && p.cancelledUnits / Math.max(1, p.unitsSold + p.cancelledUnits) >= 0.2) {
      const rate = Math.round((p.cancelledUnits / (p.unitsSold + p.cancelledUnits)) * 100);
      out.push({
        id: `opp-cancel-${p.sku}`,
        sku: p.sku,
        productName: p.name,
        type: 'highCancel',
        metricValue: `${rate}% ${locale === 'ar' ? 'إلغاء' : 'cancel'}`,
        supportingDetail:
          locale === 'ar'
            ? `${p.cancelledUnits} وحدات ملغاة مقابل ${p.unitsSold} مكتملة`
            : `${p.cancelledUnits} cancelled units vs ${p.unitsSold} fulfilled`,
      });
    }
    if (p.profitMargin < 48) {
      out.push({
        id: `opp-margin-${p.sku}`,
        sku: p.sku,
        productName: p.name,
        type: 'lowMargin',
        metricValue: `${p.profitMargin}%`,
        supportingDetail:
          locale === 'ar'
            ? `هامش ربح أقل من متوسط المتجر (التكلفة ${p.cost} $ / السعر ${p.price} $)`
            : `Margin below store target ($${p.cost} cost / $${p.price} price)`,
      });
    }
  }

  return out.slice(0, 12);
}

// ==========================================
// PHASE FOUR: DECISION CENTER INSIGHTS
// ==========================================

export function generateDecisionInsights(
  currentOrders: Order[],
  previousOrders: Order[],
  allOrders: Order[],
  filters: Filters,
  locale: Locale = 'en',
  productsCatalog: ProductCatalogItem[] = PRODUCTS_CATALOG,
): Insight[] {
  const bounds = getPeriodBounds(filters);
  const products = computeProductPerformance(currentOrders, previousOrders, bounds.days, productsCatalog);
  const customers = computeCustomerProfiles(allOrders);
  const insights: Insight[] = [];
  const todayIso = REFERENCE_NOW.toISOString().slice(0, 10);

  // 1. Product surge insight (real calculation)
  const surging = products.find((p) => p.trendPct !== null && p.trendPct >= 15 && p.unitsSold >= 2);
  if (surging) {
    const isLow = surging.stockStatus === 'Critical' || surging.stockStatus === 'Low Stock';
    insights.push({
      id: `ins-surge-${surging.sku}`,
      titleKey: 'product_surge',
      titleEn: `${surging.name} demand surged by +${surging.trendPct}%`,
      titleAr: `ارتفاع مبيعات ${surging.name} بنسبة +${surging.trendPct}%`,
      priority: isLow ? 'Critical' : 'High',
      category: 'Products',
      metrics: [
        { labelEn: 'Revenue Change', labelAr: 'التغير في الإيراد', value: `+${surging.trendPct}%` },
        { labelEn: 'Units Sold', labelAr: 'الوحدات المباعة', value: String(surging.unitsSold) },
        { labelEn: 'Stock Left', labelAr: 'المخزون الحالي', value: String(surging.stockQuantity) },
      ],
      whyItMattersEn: `Sales for ${surging.name} expanded faster than the rest of ${surging.category} during the selected window.`,
      whyItMattersAr: `شهد منتج ${surging.name} نمواً متسارعاً مقارنة بباقي منتجات فئة ${surging.category} خلال الفترة المحددة.`,
      recommendedActionEn: isLow
        ? `Prioritize restocking ${surging.sku} immediately (only ${surging.stockQuantity} units remaining) and verify supplier lead times.`
        : `Monitor stock velocity and consider featuring ${surging.name} in high-margin storefront bundles.`,
      recommendedActionAr: isLow
        ? `أعد طلب المخزون لـ ${surging.sku} فوراً (متبقي ${surging.stockQuantity} قطعة فقط) وراجع مواعيد التوريد.`
        : `تابع سرعة دوران المخزون وفكّر في إبراز ${surging.name} ضمن العروض ذات الهامش الأعلى.`,
      expectedImpactEn: `Protects ~$${Math.round(surging.revenue * 0.25)} in projected follow-on period revenue.`,
      expectedImpactAr: `يحافظ على نحو ${Math.round(surging.revenue * 0.25)} $ من الإيرادات المتوقعة للفترة القادمة.`,
      relatedEntity: { type: 'product', id: surging.sku, label: surging.name },
      createdAt: todayIso,
      impactScore: isLow ? 95 : 82,
      chartSeries: [
        { label: 'Prev', current: Math.round(surging.revenue / (1 + (surging.trendPct ?? 0) / 100)), previous: 0 },
        { label: 'Curr', current: Math.round(surging.revenue), previous: 0 },
      ],
    });
  }

  // 2. Cancellation rate change insight
  const currCancelRate = currentOrders.length
    ? (currentOrders.filter((o) => o.status === 'Cancelled').length / currentOrders.length) * 100
    : 0;
  const prevCancelRate = previousOrders.length
    ? (previousOrders.filter((o) => o.status === 'Cancelled').length / previousOrders.length) * 100
    : 0;
  const cancelDiff = currCancelRate - prevCancelRate;
  const codOrders = currentOrders.filter((o) => o.paymentMethod === 'Cash on Delivery');
  const codCancelRate = codOrders.length
    ? (codOrders.filter((o) => o.status === 'Cancelled').length / codOrders.length) * 100
    : 0;

  if (currCancelRate >= 8 || cancelDiff > 1.5) {
    const cancelledValue = currentOrders
      .filter((o) => o.status === 'Cancelled')
      .reduce((s, o) => s + o.amount, 0);
    insights.push({
      id: 'ins-cancellation-pattern',
      titleKey: 'cancellation_spike',
      titleEn:
        cancelDiff > 0
          ? `Cancellation rate rose by +${cancelDiff.toFixed(1)} pp to ${currCancelRate.toFixed(1)}%`
          : `Elevated cancellation rate at ${currCancelRate.toFixed(1)}%`,
      titleAr:
        cancelDiff > 0
          ? `ارتفاع معدل الإلغاء بمقدار +${cancelDiff.toFixed(1)}% ليصل إلى ${currCancelRate.toFixed(1)}%`
          : `معدل إلغاء مرتفع عند ${currCancelRate.toFixed(1)}%`,
      priority: currCancelRate >= 12 ? 'Critical' : 'High',
      category: 'Orders',
      metrics: [
        { labelEn: 'Current Rate', labelAr: 'المعدل الحالي', value: `${currCancelRate.toFixed(1)}%` },
        { labelEn: 'Previous Rate', labelAr: 'المعدل السابق', value: `${prevCancelRate.toFixed(1)}%` },
        { labelEn: 'COD Cancel Rate', labelAr: 'إلغاء الدفع عند الاستلام', value: `${codCancelRate.toFixed(1)}%` },
      ],
      whyItMattersEn: `Cancelled orders locked up $${Math.round(cancelledValue)} in unfulfilled gross order value. Cash on Delivery orders show a ${codCancelRate.toFixed(1)}% cancellation rate.`,
      whyItMattersAr: `تسببت الطلبات الملغاة في ضياع ${Math.round(cancelledValue)} $ من قيمة المبيعات، مع تسجيل الدفع عند الاستلام نسبة إلغاء ${codCancelRate.toFixed(1)}%.`,
      recommendedActionEn: 'Add confirmation prompts on Cash on Delivery checkouts and audit fulfillment delays on Processing orders.',
      recommendedActionAr: 'أضف خطوة تأكيد سريعة لطلبات الدفع عند الاستلام وراجع أسباب تأخر الطلبات قيد التجهيز.',
      expectedImpactEn: `Cutting cancellations by 25% recovers ~$${Math.round(cancelledValue * 0.25)} in revenue.`,
      expectedImpactAr: `تقليل الإلغاءات بنسبة 25% يسترد نحو ${Math.round(cancelledValue * 0.25)} $ من الإيرادات.`,
      createdAt: todayIso,
      impactScore: 91,
      chartSeries: [
        { label: 'Prev %', current: Math.round(prevCancelRate * 10) / 10, previous: 0 },
        { label: 'Curr %', current: Math.round(currCancelRate * 10) / 10, previous: 0 },
        { label: 'COD %', current: Math.round(codCancelRate * 10) / 10, previous: 0 },
      ],
    });
  }

  // 3. Low stock inventory risk insight
  const criticalStock = products.filter((p) => p.stockStatus === 'Critical');
  if (criticalStock.length > 0) {
    const topCritical = criticalStock[0];
    insights.push({
      id: `ins-stock-${topCritical.sku}`,
      titleKey: 'low_stock_risk',
      titleEn: `${criticalStock.length} SKUs at critical inventory threshold`,
      titleAr: `${criticalStock.length} منتجات في مستوى مخزون حرج`,
      priority: 'Critical',
      category: 'Inventory',
      metrics: [
        { labelEn: 'Critical SKUs', labelAr: 'منتجات حرجة', value: String(criticalStock.length) },
        { labelEn: 'Lead Risk SKU', labelAr: 'أكثر منتج تأثراً', value: topCritical.sku },
        {
          labelEn: 'Days Left',
          labelAr: 'أيام حتى النفاد',
          value: topCritical.daysUntilStockout !== null ? `${topCritical.daysUntilStockout}d` : 'Low',
        },
      ],
      whyItMattersEn: `Simulated inventory levels show ${topCritical.name} has ${topCritical.stockQuantity} units remaining against a reorder point of ${topCritical.reorderPoint}.`,
      whyItMattersAr: `تظهر بيانات المخزون المحاكاة أن ${topCritical.name} يحتوي على ${topCritical.stockQuantity} قطعة فقط مقارنة بحد إعادة الطلب (${topCritical.reorderPoint}).`,
      recommendedActionEn: `Trigger replenishment orders for ${criticalStock.map((c) => c.sku).slice(0, 3).join(', ')}.`,
      recommendedActionAr: `ابدأ إعادة التوريد للأكواد: ${criticalStock.map((c) => c.sku).slice(0, 3).join('، ')}.`,
      expectedImpactEn: null,
      expectedImpactAr: null,
      relatedEntity: { type: 'product', id: topCritical.sku, label: topCritical.name },
      createdAt: todayIso,
      impactScore: 89,
      chartSeries: criticalStock.slice(0, 4).map((c) => ({
        label: c.sku,
        current: c.stockQuantity,
        previous: c.reorderPoint,
      })),
    });
  }

  // 4. At-Risk / Cannot Lose Them High-Value Customer Retention
  const cannotLose = customers.filter((c) => c.segment === 'Cannot Lose Them' || c.segment === 'At Risk');
  if (cannotLose.length > 0) {
    const atRiskRev = cannotLose.reduce((s, c) => s + c.totalSpent, 0);
    const vip = cannotLose[0];
    insights.push({
      id: 'ins-customer-retention',
      titleKey: 'customer_at_risk',
      titleEn: `${cannotLose.length} high-value or repeat customers entered At-Risk cohorts`,
      titleAr: `${cannotLose.length} عملاء متكررين انتقلوا لشريحة المعرضين للفقدان`,
      priority: 'High',
      category: 'Customers',
      metrics: [
        { labelEn: 'Cohort Size', labelAr: 'عدد العملاء', value: String(cannotLose.length) },
        { labelEn: 'Historical LTV', labelAr: 'القيمة التاريخية', value: `$${Math.round(atRiskRev)}` },
        { labelEn: 'Top Account', labelAr: 'أبرز عميل', value: vip.name },
      ],
      whyItMattersEn: `These customers previously generated $${Math.round(atRiskRev)} in delivered spend but have not purchased in over ${DEFAULT_RFM_THRESHOLDS.recentDaysWarm} days.`,
      whyItMattersAr: `حقق هؤلاء العملاء إنفاقاً تاريخياً قدره ${Math.round(atRiskRev)} $ لكنهم لم يشتروا منذ أكثر من ${DEFAULT_RFM_THRESHOLDS.recentDaysWarm} يوماً.`,
      recommendedActionEn: `Inspect ${vip.name}'s favorite category (${vip.favoriteCategory}) and prepare targeted win-back outreach.`,
      recommendedActionAr: `راجع الفئة المفضلة للعميل ${vip.name} (${vip.favoriteCategory}) وأعد حملة استعادة مخصصة.`,
      expectedImpactEn: `Re-activating 20% of this cohort recovers ~$${Math.round(atRiskRev * 0.12)} in repeat orders.`,
      expectedImpactAr: `استعادة 20% من هذه الشريحة يحقق نحو ${Math.round(atRiskRev * 0.12)} $ من الطلبات المتكررة.`,
      relatedEntity: { type: 'customer', id: vip.id, label: vip.name },
      createdAt: todayIso,
      impactScore: 84,
      chartSeries: cannotLose.slice(0, 4).map((c) => ({
        label: c.id,
        current: Math.round(c.totalSpent),
        previous: c.recencyDays,
      })),
    });
  }

  // 5. Channel concentration / performance insight
  const channels = revenueBySalesChannel(currentOrders);
  const topCh = channels[0];
  const totalChRev = channels.reduce((s, c) => s + c.revenue, 0) || 1;
  if (topCh && topCh.revenue > 0) {
    const share = Math.round((topCh.revenue / totalChRev) * 100);
    insights.push({
      id: 'ins-channel-share',
      titleKey: 'channel_concentration',
      titleEn: `${topCh.channel} drives ${share}% of filtered period revenue`,
      titleAr: `قناة ${topCh.channel} تمثل ${share}% من إيرادات الفترة`,
      priority: 'Medium',
      category: 'Revenue',
      metrics: [
        { labelEn: 'Channel Revenue', labelAr: 'إيراد القناة', value: `$${topCh.revenue}` },
        { labelEn: 'Order Volume', labelAr: 'عدد الطلبات', value: String(topCh.orders) },
        { labelEn: 'Share', labelAr: 'الحصة', value: `${share}%` },
      ],
      whyItMattersEn: `Most customer transactions originate from ${topCh.channel}, while smaller channels carry diversification upside.`,
      whyItMattersAr: `تتركز غالبية المبيعات في قناة ${topCh.channel}، مما يجعل القنوات الأخرى فرصة للتوسع وتنويع المخاطر.`,
      recommendedActionEn: 'Compare average order value across Web Store, Mobile App, and Instagram Shop before shifting acquisition budget.',
      recommendedActionAr: 'قارن متوسط قيمة الطلب عبر المتجر والتطبيق وإنستغرام قبل إعادة توزيع ميزانية التسويق.',
      expectedImpactEn: null,
      expectedImpactAr: null,
      createdAt: todayIso,
      impactScore: 68,
      chartSeries: channels.map((c) => ({ label: c.channel, current: c.revenue, previous: 0 })),
    });
  }

  // 6. Margin / Cost efficiency insight
  const totalRev = currentOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.amount, 0);
  const totalCost = currentOrders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.costTotal, 0);
  const grossMargin = totalRev > 0 ? ((totalRev - totalCost) / totalRev) * 100 : 0;
  const lowestMarginProd = products.slice().sort((a, b) => a.profitMargin - b.profitMargin)[0];
  if (lowestMarginProd && totalRev > 0) {
    insights.push({
      id: 'ins-margin-audit',
      titleKey: 'margin_audit',
      titleEn: `Store gross margin sits at ${grossMargin.toFixed(1)}% (lowest SKU: ${lowestMarginProd.profitMargin}%)`,
      titleAr: `هامش الربح الإجمالي للمتجر ${grossMargin.toFixed(1)}% (أقل منتج: ${lowestMarginProd.profitMargin}%)`,
      priority: grossMargin < 50 ? 'High' : 'Low',
      category: 'Operations',
      metrics: [
        { labelEn: 'Gross Margin', labelAr: 'هامش الربح', value: `${grossMargin.toFixed(1)}%` },
        { labelEn: 'Gross Profit', labelAr: 'مجمل الربح', value: `$${Math.round(totalRev - totalCost)}` },
        { labelEn: 'Lowest SKU', labelAr: 'أقل هامش', value: `${lowestMarginProd.profitMargin}%` },
      ],
      whyItMattersEn: `${lowestMarginProd.name} carries the tightest unit economics ($${lowestMarginProd.cost} cost vs $${lowestMarginProd.price} price).`,
      whyItMattersAr: `يسجل ${lowestMarginProd.name} أقل هامش ربح للوحدة (التكلفة ${lowestMarginProd.cost} $ مقابل السعر ${lowestMarginProd.price} $).`,
      recommendedActionEn: 'Evaluate bundling low-margin items with high-margin accessories or adjusting free-shipping thresholds.',
      recommendedActionAr: 'قيّم دمج المنتجات منخفضة الهامش في حزم مع منتجات عالية الهامش أو تعديل حد الشحن المجاني.',
      expectedImpactEn: `Improving gross margin by +2 pp adds $${Math.round(totalRev * 0.02)} in gross profit.`,
      expectedImpactAr: `رفع هامش الربح بمقدار 2% يضيف ${Math.round(totalRev * 0.02)} $ إلى مجمل الربح.`,
      relatedEntity: { type: 'product', id: lowestMarginProd.sku, label: lowestMarginProd.name },
      createdAt: todayIso,
      impactScore: grossMargin < 50 ? 78 : 55,
      chartSeries: products.slice(0, 5).map((p) => ({
        label: p.sku,
        current: p.profitMargin,
        previous: Math.round(grossMargin),
      })),
    });
  }

  // Fallback if period has very few orders
  if (insights.length === 0 && locale) {
    insights.push({
      id: 'ins-low-sample',
      titleKey: 'low_sample',
      titleEn: 'Expand filter window for deeper anomaly detection',
      titleAr: 'وسّع نطاق الفلتر لاكتشاف أنماط وتوصيات أعمق',
      priority: 'Low',
      category: 'Operations',
      metrics: [{ labelEn: 'Matched Orders', labelAr: 'الطلبات المطابقة', value: String(currentOrders.length) }],
      whyItMattersEn: 'Small sample sizes reduce statistical signal for period-over-period comparisons.',
      whyItMattersAr: 'حجم العينة الصغير يقلل من دقة المقارنات الزمنية واكتشاف الأنماط.',
      recommendedActionEn: 'Switch the date range to 30 days or 90 days to evaluate full product and cohort behavior.',
      recommendedActionAr: 'بدّل النطاق الزمني إلى 30 يوماً أو 90 يوماً لتحليل أداء المنتجات والعملاء بدقة أعلى.',
      expectedImpactEn: null,
      expectedImpactAr: null,
      createdAt: todayIso,
      impactScore: 40,
      chartSeries: [],
    });
  }

  return insights.sort((a, b) => b.impactScore - a.impactScore);
}

// ==========================================
// PHASE FIVE: WHAT CHANGED?
// ==========================================

export function computeWhatChanged(
  currentOrders: Order[],
  previousOrders: Order[],
  filters: Filters,
  allOrders: Order[],
): WhatChangedSummary {
  const kpis = computeKpis(currentOrders, previousOrders, filters, allOrders);

  const metrics: PeriodComparisonMetric[] = kpis.map((k) => {
    const absDiff = k.value - k.previousValue;
    return {
      key: k.label,
      current: k.value,
      previous: k.previousValue,
      absDiff,
      pctDiff: k.change,
      format: k.format,
      invertGood: k.invertTrend,
    };
  });

  const scored = metrics.filter((m) => m.pctDiff !== null);
  let largestPositive: PeriodComparisonMetric | null = null;
  let largestNegative: PeriodComparisonMetric | null = null;

  for (const m of scored) {
    const effectiveChange = m.invertGood ? -(m.pctDiff ?? 0) : (m.pctDiff ?? 0);
    if (effectiveChange > 0 && (!largestPositive || effectiveChange > (largestPositive.invertGood ? -(largestPositive.pctDiff ?? 0) : (largestPositive.pctDiff ?? 0)))) {
      largestPositive = m;
    }
    if (effectiveChange < 0 && (!largestNegative || effectiveChange < (largestNegative.invertGood ? -(largestNegative.pctDiff ?? 0) : (largestNegative.pctDiff ?? 0)))) {
      largestNegative = m;
    }
  }

  // Fastest growing product
  const prodCurr = new Map<string, number>();
  const prodPrev = new Map<string, number>();
  for (const o of currentOrders) {
    for (const item of o.items) prodCurr.set(item.product, (prodCurr.get(item.product) ?? 0) + item.lineTotal);
  }
  for (const o of previousOrders) {
    for (const item of o.items) prodPrev.set(item.product, (prodPrev.get(item.product) ?? 0) + item.lineTotal);
  }

  let fastestGrowingProduct: WhatChangedSummary['fastestGrowingProduct'] = null;
  for (const [name, cRev] of prodCurr.entries()) {
    const pRev = prodPrev.get(name) ?? 0;
    if (pRev > 0) {
      const pct = Math.round(((cRev - pRev) / pRev) * 1000) / 10;
      if (!fastestGrowingProduct || pct > fastestGrowingProduct.pct) {
        fastestGrowingProduct = { name, currentRev: Math.round(cRev), prevRev: Math.round(pRev), pct };
      }
    }
  }

  // Category contributions & waterfall bridge
  const catCurr = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]));
  const catPrev = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]));
  for (const o of currentOrders) catCurr.set(o.category, (catCurr.get(o.category) ?? 0) + o.amount);
  for (const o of previousOrders) catPrev.set(o.category, (catPrev.get(o.category) ?? 0) + o.amount);

  const categoryContributions = CATEGORIES.map((category) => {
    const current = Math.round(catCurr.get(category) ?? 0);
    const previous = Math.round(catPrev.get(category) ?? 0);
    return { category, current, previous, diff: current - previous };
  });

  const declining = categoryContributions.filter((c) => c.diff < 0).sort((a, b) => a.diff - b.diff)[0];
  const biggestDecliningCategory = declining
    ? { category: declining.category, currentRev: declining.current, prevRev: declining.previous, diff: declining.diff }
    : null;

  const prevRevTotal = Math.round(previousOrders.reduce((s, o) => s + o.amount, 0));
  const currRevTotal = Math.round(currentOrders.reduce((s, o) => s + o.amount, 0));

  const waterfallSteps: WhatChangedSummary['waterfallSteps'] = [
    { name: 'Previous', value: prevRevTotal, isTotal: true },
    ...categoryContributions.map((c) => ({ name: c.category, value: c.diff })),
    { name: 'Current', value: currRevTotal, isTotal: true },
  ];

  return {
    metrics,
    largestPositive,
    largestNegative,
    fastestGrowingProduct,
    biggestDecliningCategory,
    categoryContributions,
    waterfallSteps,
  };
}

// ==========================================
// PHASE SIX: STATISTICAL REVENUE FORECASTING
// ==========================================

export function computeForecast(
  allOrders: Order[],
  horizon: ForecastHorizon,
  locale: Locale = 'en',
): ForecastResult {
  const historyDays = Math.max(30, horizon);
  const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US';
  const dailyBuckets: { label: string; revenue: number; orders: number }[] = [];

  for (let i = historyDays - 1; i >= 0; i--) {
    const d = new Date(REFERENCE_NOW.getTime() - i * DAY_MS);
    const key = d.toISOString().slice(0, 10);
    const dayOrders = allOrders.filter(
      (o) => o.date.toISOString().slice(0, 10) === key && o.status !== 'Cancelled',
    );
    dailyBuckets.push({
      label: d.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      revenue: Math.round(dayOrders.reduce((s, o) => s + o.amount, 0)),
      orders: dayOrders.length,
    });
  }

  // Simple linear regression on daily revenue + weighted moving average blend
  const n = dailyBuckets.length;
  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let sumOrders = 0;

  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += dailyBuckets[i].revenue;
    sumXY += i * dailyBuckets[i].revenue;
    sumX2 += i * i;
    sumOrders += dailyBuckets[i].orders;
  }

  const denom = n * sumX2 - sumX * sumX || 1;
  const slope = (n * sumXY - sumX * sumY) / denom;
  const intercept = (sumY - slope * sumX) / n;

  // Residual standard error for transparent 80% confidence interval (z = 1.28)
  let sqErr = 0;
  for (let i = 0; i < n; i++) {
    const pred = intercept + slope * i;
    sqErr += Math.pow(dailyBuckets[i].revenue - pred, 2);
  }
  const stdErr = Math.sqrt(sqErr / Math.max(1, n - 2));
  const avgDaily = sumY / n;
  const avgOrdersPerDay = sumOrders / n;

  // Weighted average of last 14 days to anchor short-term momentum
  const recentSlice = dailyBuckets.slice(-14);
  let wSum = 0;
  let wTotal = 0;
  recentSlice.forEach((b, idx) => {
    const w = idx + 1;
    wSum += b.revenue * w;
    wTotal += w;
  });
  const wmaRecent = wTotal > 0 ? wSum / wTotal : avgDaily;

  const points: ForecastPoint[] = dailyBuckets.slice(-Math.min(30, historyDays)).map((b) => ({
    label: b.label,
    actual: b.revenue,
    forecast: null,
    lower: null,
    upper: null,
    ordersForecast: null,
  }));

  let projectedRevenue = 0;
  let projectedOrders = 0;
  let confidenceLow = 0;
  let confidenceHigh = 0;

  for (let step = 1; step <= horizon; step++) {
    const d = new Date(REFERENCE_NOW.getTime() + step * DAY_MS);
    const label = d.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' });
    const regVal = intercept + slope * (n - 1 + step);
    const blended = Math.max(0, 0.55 * regVal + 0.45 * (wmaRecent + slope * step * 0.5));
    // Uncertainty widens gently with sqrt(step)
    const band = 1.28 * stdErr * Math.sqrt(1 + step / n) * 0.65;
    const low = Math.max(0, Math.round(blended - band));
    const high = Math.round(blended + band);
    const dayOrd = Math.max(0, avgOrdersPerDay * (avgDaily > 0 ? blended / avgDaily : 1));

    projectedRevenue += blended;
    projectedOrders += dayOrd;
    confidenceLow += low;
    confidenceHigh += high;

    points.push({
      label,
      actual: null,
      forecast: Math.round(blended),
      lower: low,
      upper: high,
      ordersForecast: Math.round(dayOrd * 10) / 10,
    });
  }

  return {
    points,
    projectedRevenue: Math.round(projectedRevenue),
    projectedOrders: Math.round(projectedOrders),
    expectedMonthlyRevenue: Math.round((projectedRevenue / horizon) * 30),
    confidenceLow: Math.round(confidenceLow),
    confidenceHigh: Math.round(confidenceHigh),
    dailyTrendSlope: Math.round(slope * 100) / 100,
    historicalAvgDaily: Math.round(avgDaily),
  };
}

// ==========================================
// PHASE SEVEN: SCENARIO SIMULATOR
// ==========================================

export const DEFAULT_SCENARIO_INPUTS: ScenarioInputs = {
  orderGrowthPct: 12,
  aovChangePct: 5,
  cancellationRatePct: 6,
  productCostDeltaPct: 0,
  sellingPriceDeltaPct: 0,
  marketingSpend: 1500,
};

export function simulateScenario(baselineOrders: Order[], inputs: ScenarioInputs): ScenarioOutputs {
  const nonCancelled = baselineOrders.filter((o) => o.status !== 'Cancelled');
  const baselineOrdersCount = baselineOrders.length;
  const baselineRevenue = nonCancelled.reduce((s, o) => s + o.amount, 0);
  const baselineCost = nonCancelled.reduce((s, o) => s + o.costTotal, 0);
  const baselineGrossProfit = baselineRevenue - baselineCost;
  const baselineMarginPct = baselineRevenue > 0 ? (baselineGrossProfit / baselineRevenue) * 100 : 0;

  const baseAov = nonCancelled.length ? baselineRevenue / nonCancelled.length : 100;
  const baseCostPerOrder = nonCancelled.length ? baselineCost / nonCancelled.length : 50;

  const projectedTotalOrders = Math.max(0, baselineOrdersCount * (1 + inputs.orderGrowthPct / 100));
  const fulfillmentFactor = Math.max(0, 1 - inputs.cancellationRatePct / 100);
  const projectedFulfilledOrders = projectedTotalOrders * fulfillmentFactor;

  const effectiveAov = baseAov * (1 + inputs.aovChangePct / 100) * (1 + inputs.sellingPriceDeltaPct / 100);
  const effectiveUnitCost = baseCostPerOrder * (1 + inputs.productCostDeltaPct / 100);

  const projectedRevenue = projectedFulfilledOrders * effectiveAov;
  const projectedCost = projectedFulfilledOrders * effectiveUnitCost;
  const projectedGrossProfit = projectedRevenue - projectedCost;
  const projectedNetProfit = projectedGrossProfit - inputs.marketingSpend;
  const projectedMarginPct = projectedRevenue > 0 ? (projectedGrossProfit / projectedRevenue) * 100 : 0;

  const revenueDiffPct = baselineRevenue > 0 ? ((projectedRevenue - baselineRevenue) / baselineRevenue) * 100 : 0;
  const profitDiffPct =
    baselineGrossProfit > 0 ? ((projectedGrossProfit - baselineGrossProfit) / baselineGrossProfit) * 100 : 0;

  return {
    baselineRevenue: Math.round(baselineRevenue),
    baselineOrders: baselineOrdersCount,
    baselineCost: Math.round(baselineCost),
    baselineGrossProfit: Math.round(baselineGrossProfit),
    baselineMarginPct: Math.round(baselineMarginPct * 10) / 10,
    projectedRevenue: Math.round(projectedRevenue),
    projectedOrders: Math.round(projectedTotalOrders),
    projectedCost: Math.round(projectedCost),
    projectedGrossProfit: Math.round(projectedGrossProfit),
    projectedNetProfit: Math.round(projectedNetProfit),
    projectedMarginPct: Math.round(projectedMarginPct * 10) / 10,
    revenueDiffPct: Math.round(revenueDiffPct * 10) / 10,
    profitDiffPct: Math.round(profitDiffPct * 10) / 10,
  };
}
