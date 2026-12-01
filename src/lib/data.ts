import { COUNTRY_AR, Locale } from './translations';

export type Category = 'Electronics' | 'Apparel' | 'Home & Living' | 'Beauty' | 'Sports';
export type OrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Cancelled';

export interface Order {
  id: string;
  customer: string;
  email: string;
  product: string;
  category: Category;
  amount: number;
  quantity: number;
  status: OrderStatus;
  date: Date;
  country: string;
}

export const CATEGORIES: Category[] = ['Electronics', 'Apparel', 'Home & Living', 'Beauty', 'Sports'];
export const STATUSES: OrderStatus[] = ['Delivered', 'Shipped', 'Processing', 'Cancelled'];

export type RangeKey = '7d' | '30d' | '90d' | '12m';
export const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: '7d', label: '7 days', days: 7 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
  { key: '12m', label: '12 months', days: 365 },
];

// Fixed anchor so the demo renders identical data on server and client.
export const REFERENCE_NOW = new Date('2026-11-30T18:00:00Z');
const DAY = 24 * 60 * 60 * 1000;

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = ['Omar', 'Sara', 'Youssef', 'Mariam', 'Karim', 'Nour', 'Ahmed', 'Salma', 'Mostafa', 'Hana', 'Tarek', 'Farah', 'Khaled', 'Dina', 'Adham', 'Laila', 'Hassan', 'Mona', 'Ziad', 'Rana'];
const LAST = ['Ibrahim', 'Hassan', 'Ali', 'Mansour', 'El-Sayed', 'Kamal', 'Farouk', 'Nasser', 'Aziz', 'Shawky', 'Adel', 'Fahmy', 'Rizk', 'Samir', 'Gamal', 'Tawfik'];
const COUNTRIES = ['Egypt', 'UAE', 'Saudi Arabia', 'Germany', 'France', 'UK', 'USA', 'Kuwait'];

const PRODUCTS: { name: string; category: Category; price: number }[] = [
  { name: 'Aurora Wireless Headphones', category: 'Electronics', price: 189 },
  { name: 'Nimbus Smart Watch', category: 'Electronics', price: 249 },
  { name: 'Volt USB-C Hub 8-in-1', category: 'Electronics', price: 79 },
  { name: 'Pixel Mechanical Keyboard', category: 'Electronics', price: 129 },
  { name: 'Orbit 4K Webcam', category: 'Electronics', price: 99 },
  { name: 'Atlas Oversized Hoodie', category: 'Apparel', price: 65 },
  { name: 'Drift Running Sneakers', category: 'Apparel', price: 140 },
  { name: 'Nova Denim Jacket', category: 'Apparel', price: 95 },
  { name: 'Echo Linen Shirt', category: 'Apparel', price: 55 },
  { name: 'Terra Ceramic Vase Set', category: 'Home & Living', price: 48 },
  { name: 'Lumen Desk Lamp', category: 'Home & Living', price: 85 },
  { name: 'Haven Weighted Blanket', category: 'Home & Living', price: 120 },
  { name: 'Amber Scented Candle Trio', category: 'Home & Living', price: 38 },
  { name: 'Glow Vitamin C Serum', category: 'Beauty', price: 42 },
  { name: 'Silk Argan Hair Oil', category: 'Beauty', price: 28 },
  { name: 'Pure Clay Face Mask', category: 'Beauty', price: 24 },
  { name: 'Pulse Yoga Mat Pro', category: 'Sports', price: 58 },
  { name: 'Core Resistance Bands Set', category: 'Sports', price: 35 },
  { name: 'Summit Insulated Bottle', category: 'Sports', price: 32 },
  { name: 'Stride Smart Jump Rope', category: 'Sports', price: 45 },
];

function buildOrders(): Order[] {
  const rand = mulberry32(20261130);
  const orders: Order[] = [];
  for (let i = 0; i < 240; i++) {
    // More orders in recent months so trends look alive.
    const bias = Math.pow(rand(), 1.8);
    const daysAgo = Math.floor(bias * 365);
    const date = new Date(REFERENCE_NOW.getTime() - daysAgo * DAY - Math.floor(rand() * DAY * 0.9));
    const product = PRODUCTS[Math.floor(rand() * PRODUCTS.length)];
    const first = FIRST[Math.floor(rand() * FIRST.length)];
    const last = LAST[Math.floor(rand() * LAST.length)];
    const quantity = 1 + Math.floor(rand() * 3);
    const sr = rand();
    const status: OrderStatus = sr < 0.62 ? 'Delivered' : sr < 0.8 ? 'Shipped' : sr < 0.92 ? 'Processing' : 'Cancelled';
    orders.push({
      id: `ORD-${1042 + i}`,
      customer: `${first} ${last}`,
      email: `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}@example.com`,
      product: product.name,
      category: product.category,
      amount: Math.round(product.price * quantity * (0.9 + rand() * 0.25) * 100) / 100,
      quantity,
      status,
      date,
      country: COUNTRIES[Math.floor(rand() * COUNTRIES.length)],
    });
  }
  return orders.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const ORDERS: Order[] = buildOrders();

export interface Filters {
  range: RangeKey;
  category: Category | 'All';
  status: OrderStatus | 'All';
}

export function filterOrders(orders: Order[], f: Filters): Order[] {
  const days = RANGES.find((r) => r.key === f.range)!.days;
  const from = REFERENCE_NOW.getTime() - days * DAY;
  return orders.filter(
    (o) =>
      o.date.getTime() >= from &&
      (f.category === 'All' || o.category === f.category) &&
      (f.status === 'All' || o.status === f.status),
  );
}

export function previousPeriodOrders(orders: Order[], f: Filters): Order[] {
  const days = RANGES.find((r) => r.key === f.range)!.days;
  const to = REFERENCE_NOW.getTime() - days * DAY;
  const from = to - days * DAY;
  return orders.filter(
    (o) =>
      o.date.getTime() >= from &&
      o.date.getTime() < to &&
      (f.category === 'All' || o.category === f.category) &&
      (f.status === 'All' || o.status === f.status),
  );
}

export type KpiKey = 'Total revenue' | 'Orders' | 'Avg. order value' | 'Customers';

export interface SparkPoint {
  label: string;
  value: number;
}

export interface Kpi {
  label: KpiKey;
  value: number;
  format: 'currency' | 'number';
  change: number | null; // % vs previous period
  sparkline: SparkPoint[];
}

function buildKpiSparklines(current: Order[], range: RangeKey, locale: Locale): Record<KpiKey, SparkPoint[]> {
  const days = RANGES.find((r) => r.key === range)!.days;
  const sliceCount = 10;
  const spanMs = days * DAY;
  const bucketMs = spanMs / sliceCount;
  const startMs = REFERENCE_NOW.getTime() - spanMs;
  const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US';

  const buckets = Array.from({ length: sliceCount }, (_, i) => {
    const mid = new Date(startMs + (i + 0.5) * bucketMs);
    return {
      label: mid.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      revenue: 0,
      orders: 0,
      customers: new Set<string>(),
    };
  });

  for (const o of current) {
    const idx = Math.min(sliceCount - 1, Math.max(0, Math.floor((o.date.getTime() - startMs) / bucketMs)));
    buckets[idx].revenue += o.amount;
    buckets[idx].orders += 1;
    buckets[idx].customers.add(o.email);
  }

  return {
    'Total revenue': buckets.map((b) => ({ label: b.label, value: Math.round(b.revenue) })),
    Orders: buckets.map((b) => ({ label: b.label, value: b.orders })),
    'Avg. order value': buckets.map((b) => ({
      label: b.label,
      value: b.orders ? Math.round(b.revenue / b.orders) : 0,
    })),
    Customers: buckets.map((b) => ({ label: b.label, value: b.customers.size })),
  };
}

export function computeKpis(current: Order[], previous: Order[], range: RangeKey = '30d', locale: Locale = 'en'): Kpi[] {
  const revenue = current.reduce((s, o) => s + o.amount, 0);
  const prevRevenue = previous.reduce((s, o) => s + o.amount, 0);
  const count = current.length;
  const prevCount = previous.length;
  const aov = count ? revenue / count : 0;
  const prevAov = prevCount ? prevRevenue / prevCount : 0;
  const customers = new Set(current.map((o) => o.email)).size;
  const prevCustomers = new Set(previous.map((o) => o.email)).size;
  const pct = (a: number, b: number) => (b > 0 ? ((a - b) / b) * 100 : null);
  const sparks = buildKpiSparklines(current, range, locale);

  return [
    { label: 'Total revenue', value: revenue, format: 'currency', change: pct(revenue, prevRevenue), sparkline: sparks['Total revenue'] },
    { label: 'Orders', value: count, format: 'number', change: pct(count, prevCount), sparkline: sparks.Orders },
    { label: 'Avg. order value', value: aov, format: 'currency', change: pct(aov, prevAov), sparkline: sparks['Avg. order value'] },
    { label: 'Customers', value: customers, format: 'number', change: pct(customers, prevCustomers), sparkline: sparks.Customers },
  ];
}

export interface TimePoint {
  label: string;
  revenue: number;
  orders: number;
}

export function revenueOverTime(orders: Order[], range: RangeKey, locale: Locale = 'en'): TimePoint[] {
  const days = RANGES.find((r) => r.key === range)!.days;
  const byMonth = days > 90;
  const dateLocale = locale === 'ar' ? 'ar-EG' : 'en-US';
  const buckets = new Map<string, TimePoint & { sort: number }>();
  if (byMonth) {
    for (let i = 11; i >= 0; i--) {
      const d = new Date(Date.UTC(REFERENCE_NOW.getUTCFullYear(), REFERENCE_NOW.getUTCMonth() - i, 1));
      const key = `${d.getUTCFullYear()}-${d.getUTCMonth()}`;
      buckets.set(key, {
        label: d.toLocaleDateString(dateLocale, { month: 'short', timeZone: 'UTC' }),
        revenue: 0,
        orders: 0,
        sort: d.getTime(),
      });
    }
  } else {
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(REFERENCE_NOW.getTime() - i * DAY);
      const key = d.toISOString().slice(0, 10);
      buckets.set(key, {
        label: d.toLocaleDateString(dateLocale, { month: 'short', day: 'numeric', timeZone: 'UTC' }),
        revenue: 0,
        orders: 0,
        sort: d.getTime(),
      });
    }
  }
  for (const o of orders) {
    const key = byMonth
      ? `${o.date.getUTCFullYear()}-${o.date.getUTCMonth()}`
      : o.date.toISOString().slice(0, 10);
    const b = buckets.get(key);
    if (b) {
      b.revenue += o.amount;
      b.orders += 1;
    }
  }
  return [...buckets.values()]
    .sort((a, b) => a.sort - b.sort)
    .map(({ label, revenue, orders: n }) => ({ label, revenue: Math.round(revenue), orders: n }));
}

export interface CategoryPoint {
  category: Category;
  revenue: number;
}

export function revenueByCategory(orders: Order[]): CategoryPoint[] {
  const map = new Map<Category, number>(CATEGORIES.map((c) => [c, 0]));
  for (const o of orders) map.set(o.category, (map.get(o.category) ?? 0) + o.amount);
  return CATEGORIES.map((c) => ({ category: c, revenue: Math.round(map.get(c) ?? 0) }));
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
    curr.revenue += o.amount;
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
    const p = map.get(o.product) ?? { product: o.product, category: o.category, revenue: 0, units: 0 };
    p.revenue += o.amount;
    p.units += o.quantity;
    map.set(o.product, p);
  }
  return [...map.values()].sort((a, b) => b.revenue - a.revenue).slice(0, n);
}

/** Last 7 days revenue, oldest first. Feeds the 3D bar scene. */
export function weeklyRevenue(orders: Order[]): number[] {
  const out = new Array(7).fill(0);
  for (let i = 6; i >= 0; i--) {
    const from = new Date(REFERENCE_NOW.getTime() - i * DAY);
    const key = from.toISOString().slice(0, 10);
    for (const o of orders) {
      if (o.date.toISOString().slice(0, 10) === key) out[6 - i] += o.amount;
    }
  }
  return out.map((v) => Math.round(v));
}

export function fmtCurrency(n: number, locale: Locale = 'en'): string {
  const formatted = Math.round(n).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 0,
  });
  return locale === 'ar' ? `${formatted} $` : `$${formatted}`;
}

export function fmtNumber(n: number, locale: Locale = 'en'): string {
  return Math.round(n).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US');
}

export function fmtDate(d: Date, locale: Locale = 'en'): string {
  return d.toLocaleDateString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function fmtCountry(country: string, locale: Locale = 'en'): string {
  return locale === 'ar' ? COUNTRY_AR[country] ?? country : country;
}
