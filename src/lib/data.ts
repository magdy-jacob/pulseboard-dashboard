import { COUNTRY_AR, Locale } from './translations';
import type {
  Category,
  CustomerRecord,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  ProductCatalogItem,
  RangeKey,
  SalesChannel,
} from './types';

export type {
  Category,
  CustomerRecord,
  Filters,
  Kpi,
  KpiKey,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductCatalogItem,
  RangeKey,
  SalesChannel,
  SparkPoint,
} from './types';

export const CATEGORIES: Category[] = ['Electronics', 'Apparel', 'Home & Living', 'Beauty', 'Sports'];
export const STATUSES: OrderStatus[] = ['Delivered', 'Shipped', 'Processing', 'Cancelled'];
export const PAYMENT_METHODS: PaymentMethod[] = ['Credit Card', 'Apple Pay', 'Cash on Delivery', 'Bank Transfer'];
export const SALES_CHANNELS: SalesChannel[] = ['Web Store', 'Mobile App', 'Instagram Shop', 'Marketplace'];

export const RANGES: { key: RangeKey; label: string; days: number }[] = [
  { key: 'today', label: 'Today', days: 1 },
  { key: '7d', label: '7 days', days: 7 },
  { key: '30d', label: '30 days', days: 30 },
  { key: '90d', label: '90 days', days: 90 },
  { key: 'thisMonth', label: 'This month', days: 30 },
  { key: 'lastMonth', label: 'Last month', days: 31 },
  { key: '12m', label: '12 months', days: 365 },
  { key: 'custom', label: 'Custom', days: 30 },
];

// Fixed anchor so the deterministic demo renders identically on server and client.
export const REFERENCE_NOW = new Date('2026-11-30T18:00:00Z');
export const DAY_MS = 24 * 60 * 60 * 1000;

function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const FIRST = [
  'Omar', 'Sara', 'Youssef', 'Mariam', 'Karim', 'Nour', 'Ahmed', 'Salma', 'Mostafa', 'Hana',
  'Tarek', 'Farah', 'Khaled', 'Dina', 'Adham', 'Laila', 'Hassan', 'Mona', 'Ziad', 'Rana',
  'Yasser', 'Nadia', 'Sherif', 'Amina', 'Bassem', 'Reem', 'Hossam', 'Layla', 'Wael', 'Jana',
];
const LAST = [
  'Ibrahim', 'Hassan', 'Ali', 'Mansour', 'El-Sayed', 'Kamal', 'Farouk', 'Nasser',
  'Aziz', 'Shawky', 'Adel', 'Fahmy', 'Rizk', 'Samir', 'Gamal', 'Tawfik',
  'Morsy', 'Reda', 'Helmy', 'Badr', 'Sabry', 'Khattab', 'Zaki', 'Soliman',
];
const COUNTRIES = ['Egypt', 'UAE', 'Saudi Arabia', 'Germany', 'France', 'UK', 'USA', 'Kuwait'];

export const PRODUCTS_CATALOG: ProductCatalogItem[] = [
  { sku: 'ELC-101', name: 'Aurora Wireless Headphones', category: 'Electronics', price: 189, cost: 92, stockQuantity: 34, reorderPoint: 15 },
  { sku: 'ELC-102', name: 'Nimbus Smart Watch', category: 'Electronics', price: 249, cost: 132, stockQuantity: 9, reorderPoint: 14 },
  { sku: 'ELC-103', name: 'Volt USB-C Hub 8-in-1', category: 'Electronics', price: 79, cost: 34, stockQuantity: 64, reorderPoint: 20 },
  { sku: 'ELC-104', name: 'Pixel Mechanical Keyboard', category: 'Electronics', price: 129, cost: 64, stockQuantity: 18, reorderPoint: 15 },
  { sku: 'ELC-105', name: 'Orbit 4K Webcam', category: 'Electronics', price: 99, cost: 52, stockQuantity: 11, reorderPoint: 12 },
  { sku: 'APL-201', name: 'Atlas Oversized Hoodie', category: 'Apparel', price: 65, cost: 26, stockQuantity: 52, reorderPoint: 18 },
  { sku: 'APL-202', name: 'Drift Running Sneakers', category: 'Apparel', price: 140, cost: 68, stockQuantity: 7, reorderPoint: 12 },
  { sku: 'APL-203', name: 'Nova Denim Jacket', category: 'Apparel', price: 95, cost: 43, stockQuantity: 28, reorderPoint: 12 },
  { sku: 'APL-204', name: 'Echo Linen Shirt', category: 'Apparel', price: 55, cost: 24, stockQuantity: 75, reorderPoint: 18 },
  { sku: 'APL-205', name: 'Vertex Compression Tee', category: 'Apparel', price: 42, cost: 17, stockQuantity: 44, reorderPoint: 15 },
  { sku: 'HOM-301', name: 'Terra Ceramic Vase Set', category: 'Home & Living', price: 48, cost: 21, stockQuantity: 38, reorderPoint: 14 },
  { sku: 'HOM-302', name: 'Lumen Desk Lamp', category: 'Home & Living', price: 85, cost: 40, stockQuantity: 13, reorderPoint: 15 },
  { sku: 'HOM-303', name: 'Haven Weighted Blanket', category: 'Home & Living', price: 120, cost: 61, stockQuantity: 22, reorderPoint: 12 },
  { sku: 'HOM-304', name: 'Amber Scented Candle Trio', category: 'Home & Living', price: 38, cost: 14, stockQuantity: 92, reorderPoint: 20 },
  { sku: 'HOM-305', name: 'Nordic Pour-Over Kettle', category: 'Home & Living', price: 74, cost: 36, stockQuantity: 19, reorderPoint: 12 },
  { sku: 'BTY-401', name: 'Glow Vitamin C Serum', category: 'Beauty', price: 42, cost: 15, stockQuantity: 48, reorderPoint: 18 },
  { sku: 'BTY-402', name: 'Silk Argan Hair Oil', category: 'Beauty', price: 28, cost: 10, stockQuantity: 12, reorderPoint: 16 },
  { sku: 'BTY-403', name: 'Pure Clay Face Mask', category: 'Beauty', price: 24, cost: 9, stockQuantity: 66, reorderPoint: 18 },
  { sku: 'BTY-404', name: 'Velvet Peptide Night Cream', category: 'Beauty', price: 56, cost: 22, stockQuantity: 29, reorderPoint: 14 },
  { sku: 'SPT-501', name: 'Pulse Yoga Mat Pro', category: 'Sports', price: 58, cost: 25, stockQuantity: 31, reorderPoint: 14 },
  { sku: 'SPT-502', name: 'Core Resistance Bands Set', category: 'Sports', price: 35, cost: 14, stockQuantity: 55, reorderPoint: 16 },
  { sku: 'SPT-503', name: 'Summit Insulated Bottle', category: 'Sports', price: 32, cost: 13, stockQuantity: 105, reorderPoint: 20 },
  { sku: 'SPT-504', name: 'Stride Smart Jump Rope', category: 'Sports', price: 45, cost: 21, stockQuantity: 16, reorderPoint: 14 },
  { sku: 'SPT-505', name: 'Aero Recovery Foam Roller', category: 'Sports', price: 49, cost: 23, stockQuantity: 8, reorderPoint: 12 },
];

function buildCustomers(): CustomerRecord[] {
  const rand = mulberry32(20261115);
  const customers: CustomerRecord[] = [];
  const usedEmails = new Set<string>();

  for (let i = 0; i < 120; i++) {
    const first = FIRST[Math.floor(rand() * FIRST.length)];
    const last = LAST[Math.floor(rand() * LAST.length)];
    const baseEmail = `${first.toLowerCase()}.${last.toLowerCase().replace(/[^a-z]/g, '')}`;
    const email = usedEmails.has(baseEmail) ? `${baseEmail}${i + 1}@example.com` : `${baseEmail}@example.com`;
    usedEmails.add(baseEmail);

    const joinedDaysAgo = 30 + Math.floor(rand() * 420);
    customers.push({
      id: `CUST-${String(101 + i)}`,
      name: `${first} ${last}`,
      email,
      country: COUNTRIES[Math.floor(rand() * COUNTRIES.length)],
      joinedAt: new Date(REFERENCE_NOW.getTime() - joinedDaysAgo * DAY_MS),
    });
  }
  return customers;
}

export const CUSTOMERS: CustomerRecord[] = buildCustomers();

function buildOrders(customers: CustomerRecord[]): Order[] {
  const rand = mulberry32(20261130);
  const orders: Order[] = [];

  for (let i = 0; i < 280; i++) {
    // Weighted bias so recent months look realistic and active, plus repeat customers
    const bias = Math.pow(rand(), 1.65);
    const daysAgo = Math.floor(bias * 365);
    const date = new Date(REFERENCE_NOW.getTime() - daysAgo * DAY_MS - Math.floor(rand() * DAY_MS * 0.9));

    // Concentrate repeat purchases on top ~55% of customers so RFM segments form organically
    const custBias = Math.pow(rand(), 1.45);
    const customer = customers[Math.min(customers.length - 1, Math.floor(custBias * customers.length))];

    const itemCount = rand() < 0.72 ? 1 : 2;
    const items: OrderItem[] = [];
    for (let k = 0; k < itemCount; k++) {
      const product = PRODUCTS_CATALOG[Math.floor(rand() * PRODUCTS_CATALOG.length)];
      const qty = 1 + Math.floor(rand() * 2);
      const priceFactor = 0.94 + rand() * 0.14;
      const unitPrice = Math.round(product.price * priceFactor * 100) / 100;
      const lineTotal = Math.round(unitPrice * qty * 100) / 100;
      items.push({
        sku: product.sku,
        product: product.name,
        category: product.category,
        quantity: qty,
        unitPrice,
        unitCost: product.cost,
        lineTotal,
      });
    }

    const primary = items[0];
    const subtotal = Math.round(items.reduce((s, it) => s + it.lineTotal, 0) * 100) / 100;
    const discount = 0;
    const shippingCost = 0;
    const amount = Math.round((subtotal - discount + shippingCost) * 100) / 100;
    const costTotal = Math.round(items.reduce((s, it) => s + it.unitCost * it.quantity, 0) * 100) / 100;
    const quantity = items.reduce((s, it) => s + it.quantity, 0);

    const sr = rand();
    // Slight realistic status distribution across payment methods
    const pmRoll = rand();
    const paymentMethod: PaymentMethod =
      pmRoll < 0.44 ? 'Credit Card' : pmRoll < 0.68 ? 'Apple Pay' : pmRoll < 0.87 ? 'Cash on Delivery' : 'Bank Transfer';

    const chRoll = rand();
    const salesChannel: SalesChannel =
      chRoll < 0.48 ? 'Web Store' : chRoll < 0.74 ? 'Mobile App' : chRoll < 0.9 ? 'Instagram Shop' : 'Marketplace';

    // COD orders cancel slightly more often to make Insight generation authentic & discoverable
    const cancelCutoff = paymentMethod === 'Cash on Delivery' ? 0.84 : 0.93;
    const status: OrderStatus =
      sr < 0.61 ? 'Delivered' : sr < 0.8 ? 'Shipped' : sr < cancelCutoff ? 'Processing' : 'Cancelled';

    const paymentStatus: import('./types').PaymentStatus =
      status === 'Cancelled'
        ? 'Refunded'
        : status === 'Processing' && paymentMethod === 'Cash on Delivery'
          ? 'Pending'
          : 'Paid';

    orders.push({
      id: `ORD-${1042 + i}`,
      customerId: customer.id,
      customer: customer.name,
      email: customer.email,
      product: items.length > 1 ? `${primary.product} +${items.length - 1}` : primary.product,
      sku: primary.sku,
      category: primary.category,
      items,
      subtotal,
      discount,
      shippingCost,
      amount,
      costTotal,
      quantity,
      status,
      paymentStatus,
      paymentMethod,
      salesChannel,
      date,
      country: customer.country,
    });
  }

  return orders.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const ORDERS: Order[] = buildOrders(CUSTOMERS);

export function fmtCurrency(n: number, locale: Locale = 'en'): string {
  const formatted = Math.round(n).toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: 0,
  });
  return locale === 'ar' ? `${formatted} $` : `$${formatted}`;
}

export function fmtNumber(n: number, locale: Locale = 'en', maxFrac = 0): string {
  return n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: maxFrac,
  });
}

export function fmtPercent(n: number, locale: Locale = 'en', digits = 1): string {
  return `${n.toLocaleString(locale === 'ar' ? 'ar-EG' : 'en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })}%`;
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

export function isoDateInput(d: Date): string {
  return d.toISOString().slice(0, 10);
}
