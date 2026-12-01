import { PAYMENT_METHODS, REFERENCE_NOW, SALES_CHANNELS } from '@/lib/data';
import type { CustomerRecord, Order, OrderItem, PaymentMethod, ProductCatalogItem } from '@/lib/types';
import type {
  GeneratedEventResult,
  SimulationEventType,
} from '../types/simulation.types';

export const ALL_EVENT_TYPES: SimulationEventType[] = [
  'NEW_ORDER',
  'PAYMENT_RECEIVED',
  'ORDER_CANCELLED',
  'NEW_CUSTOMER',
  'STOCK_WARNING',
  'ORDER_SHIPPED',
  'ORDER_DELIVERED',
];

export const DEFAULT_EVENT_WEIGHTS: Record<SimulationEventType, number> = {
  NEW_ORDER: 45,
  PAYMENT_RECEIVED: 20,
  ORDER_CANCELLED: 5,
  NEW_CUSTOMER: 10,
  STOCK_WARNING: 5,
  ORDER_SHIPPED: 10,
  ORDER_DELIVERED: 5,
};

const SIM_FIRST = ['Lina', 'Adam', 'Rami', 'Yara', 'Nader', 'Maya', 'Sami', 'Heba', 'Fadi', 'Joud'];
const SIM_LAST = ['Nabil', 'Khoury', 'Haddad', 'Zayed', 'Mansour', 'Saeed', 'Rashed', 'Salem'];
const SIM_COUNTRIES = ['Egypt', 'UAE', 'Saudi Arabia', 'Kuwait', 'UK', 'Germany'];

/** Optional seedable PRNG (mulberry32) for deterministic testing or Math.random in live mode. */
export function createRng(seed?: number): () => number {
  if (seed === undefined) return () => Math.random();
  let s = seed >>> 0;
  return () => {
    let t = (s += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pickRandom<T>(arr: readonly T[], rng: () => number): T {
  return arr[Math.min(arr.length - 1, Math.floor(rng() * arr.length))];
}

function uniqueId(prefix: string, seq: number, existingIds: Set<string>): { id: string; nextSeq: number } {
  let cursor = seq;
  while (existingIds.has(`${prefix}${cursor}`)) {
    cursor += 1;
  }
  return { id: `${prefix}${cursor}`, nextSeq: cursor + 1 };
}

function chooseWeightedEvent(
  enabled: SimulationEventType[],
  weights: Record<SimulationEventType, number>,
  rng: () => number,
): SimulationEventType {
  const pool = enabled.length > 0 ? enabled : (['NEW_ORDER'] as SimulationEventType[]);
  const total = pool.reduce((sum, type) => sum + Math.max(0, weights[type] ?? 0), 0);
  if (total <= 0) return pool[0];
  let roll = rng() * total;
  for (const type of pool) {
    roll -= Math.max(0, weights[type] ?? 0);
    if (roll <= 0) return type;
  }
  return pool[pool.length - 1];
}

export interface GeneratorInput {
  orders: Order[];
  customers: CustomerRecord[];
  products: ProductCatalogItem[];
  enabledEventTypes: SimulationEventType[];
  weights?: Record<SimulationEventType, number>;
  nextOrderSeq: number;
  nextCustomerSeq: number;
  nextEventSeq: number;
  nowMs?: number;
  rng?: () => number;
}

export function generateBusinessEvent(input: GeneratorInput): GeneratedEventResult {
  const rng = input.rng ?? Math.random;
  const nowMs = input.nowMs ?? Date.now();
  const weights = input.weights ?? DEFAULT_EVENT_WEIGHTS;

  const existingOrderIds = new Set(input.orders.map((o) => o.id));
  const existingCustomerIds = new Set(input.customers.map((c) => c.id));
  const eventId = `EVT-${input.nextEventSeq}`;
  const nextEventSeq = input.nextEventSeq + 1;

  const chosenType = chooseWeightedEvent(input.enabledEventTypes, weights, rng);

  // Eligible pools enforcing strict business rules
  const inStockProducts = input.products.filter((p) => p.stockQuantity > 0);
  const unpaidOrders = input.orders.filter(
    (o) => o.status !== 'Cancelled' && (o.paymentStatus ?? 'Paid') === 'Pending',
  );
  const cancellableOrders = input.orders.filter(
    (o) => o.status === 'Processing' || o.status === 'Shipped',
  );
  const shippableOrders = input.orders.filter((o) => o.status === 'Processing');
  const deliverableOrders = input.orders.filter((o) => o.status === 'Shipped');
  const lowStockProducts = input.products.filter((p) => p.stockQuantity <= p.reorderPoint + 4);

  // Resolve to a valid executable event type (fallback to NEW_ORDER if pool is empty and stock exists)
  let resolvedType: SimulationEventType = chosenType;
  if (resolvedType === 'PAYMENT_RECEIVED' && unpaidOrders.length === 0) resolvedType = 'NEW_ORDER';
  if (resolvedType === 'ORDER_CANCELLED' && cancellableOrders.length === 0) resolvedType = 'NEW_ORDER';
  if (resolvedType === 'ORDER_SHIPPED' && shippableOrders.length === 0) resolvedType = 'NEW_ORDER';
  if (resolvedType === 'ORDER_DELIVERED' && deliverableOrders.length === 0) resolvedType = 'NEW_ORDER';
  if (resolvedType === 'STOCK_WARNING' && lowStockProducts.length === 0) resolvedType = 'NEW_ORDER';
  if (resolvedType === 'NEW_ORDER' && inStockProducts.length === 0) resolvedType = 'NEW_CUSTOMER';

  // 1. NEW_ORDER
  if (resolvedType === 'NEW_ORDER' && inStockProducts.length > 0) {
    const { id: orderId, nextSeq: nextOrderSeq } = uniqueId('PB-', input.nextOrderSeq, existingOrderIds);
    const customer = pickRandom(input.customers, rng);

    // Pick 1 or 2 distinct in-stock products
    const itemTargetCount = rng() < 0.72 || inStockProducts.length < 2 ? 1 : 2;
    const pickedSkus = new Set<string>();
    const items: OrderItem[] = [];
    const nextProducts = input.products.map((p) => ({ ...p }));

    for (let i = 0; i < itemTargetCount; i++) {
      const available = nextProducts.filter((p) => p.stockQuantity > 0 && !pickedSkus.has(p.sku));
      if (available.length === 0) break;
      const prod = pickRandom(available, rng);
      pickedSkus.add(prod.sku);

      const qty = Math.min(prod.stockQuantity, 1 + Math.floor(rng() * 2));
      prod.stockQuantity = Math.max(0, prod.stockQuantity - qty);

      const lineTotal = Math.round(prod.price * qty * 100) / 100;
      items.push({
        sku: prod.sku,
        product: prod.name,
        category: prod.category,
        quantity: qty,
        unitPrice: prod.price,
        unitCost: prod.cost,
        lineTotal,
      });
    }

    const subtotal = Math.round(items.reduce((s, it) => s + it.lineTotal, 0) * 100) / 100;
    const discount = subtotal >= 220 && rng() < 0.35 ? Math.round(subtotal * 0.08 * 100) / 100 : 0;
    const shippingCost = subtotal >= 150 ? 0 : 12;
    const totalAmount = Math.round((subtotal - discount + shippingCost) * 100) / 100;
    const costTotal = Math.round(items.reduce((s, it) => s + it.unitCost * it.quantity, 0) * 100) / 100;
    const quantity = items.reduce((s, it) => s + it.quantity, 0);
    const primary = items[0];

    const paymentMethod: PaymentMethod = pickRandom(PAYMENT_METHODS, rng);
    const paymentStatus = paymentMethod === 'Cash on Delivery' ? 'Pending' : 'Paid';
    const salesChannel = pickRandom(SALES_CHANNELS, rng);

    // Anchor order date on store's "Today" window so all active dashboard ranges reflect it immediately
    const orderDate = new Date(REFERENCE_NOW.getTime() - Math.floor(rng() * 4 * 60 * 60 * 1000));

    const newOrder: Order = {
      id: orderId,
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
      amount: totalAmount,
      costTotal,
      quantity,
      status: 'Processing',
      paymentStatus,
      paymentMethod,
      salesChannel,
      date: orderDate,
      country: customer.country,
      isSimulated: true,
    };

    return {
      event: {
        id: eventId,
        type: 'NEW_ORDER',
        category: 'Orders',
        titleEn: `New Order #${orderId} received`,
        titleAr: `تم استلام طلب جديد #${orderId}`,
        descriptionEn: `${customer.name} ordered ${newOrder.product} ($${Math.round(totalAmount)}) via ${salesChannel}`,
        descriptionAr: `طلب ${customer.name} منتج ${newOrder.product} ($${Math.round(totalAmount)}) عبر ${salesChannel}`,
        relatedOrderId: orderId,
        relatedProductSku: primary.sku,
        relatedCustomerId: customer.id,
        amountDelta: totalAmount,
        timestamp: nowMs,
      },
      nextOrders: [newOrder, ...input.orders],
      nextCustomers: input.customers,
      nextProducts,
      nextOrderSeq,
      nextCustomerSeq: input.nextCustomerSeq,
      nextEventSeq,
      revenueDelta: totalAmount,
      orderCreated: true,
    };
  }

  // 2. PAYMENT_RECEIVED
  if (resolvedType === 'PAYMENT_RECEIVED' && unpaidOrders.length > 0) {
    const target = pickRandom(unpaidOrders, rng);
    const nextOrders = input.orders.map((o) =>
      o.id === target.id ? { ...o, paymentStatus: 'Paid' as const } : o,
    );
    return {
      event: {
        id: eventId,
        type: 'PAYMENT_RECEIVED',
        category: 'Payments',
        titleEn: `Payment received for Order #${target.id}`,
        titleAr: `تم استلام الدفع للطلب #${target.id}`,
        descriptionEn: `$${Math.round(target.amount)} settled via ${target.paymentMethod} for ${target.customer}`,
        descriptionAr: `تم تأكيد تحصيل $${Math.round(target.amount)} عبر ${target.paymentMethod} للعميل ${target.customer}`,
        relatedOrderId: target.id,
        relatedCustomerId: target.customerId,
        amountDelta: target.amount,
        timestamp: nowMs,
      },
      nextOrders,
      nextCustomers: input.customers,
      nextProducts: input.products,
      nextOrderSeq: input.nextOrderSeq,
      nextCustomerSeq: input.nextCustomerSeq,
      nextEventSeq,
      revenueDelta: 0,
      orderCreated: false,
    };
  }

  // 3. ORDER_CANCELLED
  if (resolvedType === 'ORDER_CANCELLED' && cancellableOrders.length > 0) {
    const target = pickRandom(cancellableOrders, rng);
    const nextOrders = input.orders.map((o) =>
      o.id === target.id
        ? {
            ...o,
            status: 'Cancelled' as const,
            paymentStatus: o.paymentStatus === 'Paid' ? ('Refunded' as const) : o.paymentStatus,
          }
        : o,
    );

    // Restore stock for cancelled items safely
    const nextProducts = input.products.map((p) => {
      const matched = target.items.find((it) => it.sku === p.sku);
      return matched ? { ...p, stockQuantity: p.stockQuantity + matched.quantity } : p;
    });

    return {
      event: {
        id: eventId,
        type: 'ORDER_CANCELLED',
        category: 'Orders',
        titleEn: `Order #${target.id} cancelled`,
        titleAr: `تم إلغاء الطلب #${target.id}`,
        descriptionEn: `${target.customer}'s order ($${Math.round(target.amount)}) cancelled; stock restored`,
        descriptionAr: `تم إلغاء طلب ${target.customer} بقيمة $${Math.round(target.amount)} وإرجاع المخزون`,
        relatedOrderId: target.id,
        relatedCustomerId: target.customerId,
        amountDelta: -target.amount,
        timestamp: nowMs,
      },
      nextOrders,
      nextCustomers: input.customers,
      nextProducts,
      nextOrderSeq: input.nextOrderSeq,
      nextCustomerSeq: input.nextCustomerSeq,
      nextEventSeq,
      revenueDelta: -target.amount,
      orderCreated: false,
    };
  }

  // 4. ORDER_SHIPPED
  if (resolvedType === 'ORDER_SHIPPED' && shippableOrders.length > 0) {
    const target = pickRandom(shippableOrders, rng);
    const nextOrders = input.orders.map((o) =>
      o.id === target.id ? { ...o, status: 'Shipped' as const } : o,
    );
    return {
      event: {
        id: eventId,
        type: 'ORDER_SHIPPED',
        category: 'Fulfillment',
        titleEn: `Order #${target.id} has been shipped`,
        titleAr: `تم شحن الطلب #${target.id}`,
        descriptionEn: `Dispatched ${target.product} to ${target.customer} (${target.country})`,
        descriptionAr: `تم شحن ${target.product} إلى ${target.customer} (${target.country})`,
        relatedOrderId: target.id,
        relatedCustomerId: target.customerId,
        timestamp: nowMs,
      },
      nextOrders,
      nextCustomers: input.customers,
      nextProducts: input.products,
      nextOrderSeq: input.nextOrderSeq,
      nextCustomerSeq: input.nextCustomerSeq,
      nextEventSeq,
      revenueDelta: 0,
      orderCreated: false,
    };
  }

  // 5. ORDER_DELIVERED
  if (resolvedType === 'ORDER_DELIVERED' && deliverableOrders.length > 0) {
    const target = pickRandom(deliverableOrders, rng);
    const nextOrders = input.orders.map((o) =>
      o.id === target.id
        ? { ...o, status: 'Delivered' as const, paymentStatus: 'Paid' as const }
        : o,
    );
    return {
      event: {
        id: eventId,
        type: 'ORDER_DELIVERED',
        category: 'Fulfillment',
        titleEn: `Order #${target.id} delivered`,
        titleAr: `تم تسليم الطلب #${target.id}`,
        descriptionEn: `Fulfillment completed for ${target.customer} ($${Math.round(target.amount)})`,
        descriptionAr: `اكتمل تسليم الطلب للعميل ${target.customer} ($${Math.round(target.amount)})`,
        relatedOrderId: target.id,
        relatedCustomerId: target.customerId,
        timestamp: nowMs,
      },
      nextOrders,
      nextCustomers: input.customers,
      nextProducts: input.products,
      nextOrderSeq: input.nextOrderSeq,
      nextCustomerSeq: input.nextCustomerSeq,
      nextEventSeq,
      revenueDelta: 0,
      orderCreated: false,
    };
  }

  // 6. STOCK_WARNING
  if (resolvedType === 'STOCK_WARNING' && lowStockProducts.length > 0) {
    const prod = pickRandom(lowStockProducts, rng);
    return {
      event: {
        id: eventId,
        type: 'STOCK_WARNING',
        category: 'Inventory',
        titleEn: `Product ${prod.sku} is running low`,
        titleAr: `تنبيه انخفاض مخزون المنتج ${prod.sku}`,
        descriptionEn: `${prod.name} has ${prod.stockQuantity} units remaining (reorder point: ${prod.reorderPoint})`,
        descriptionAr: `متبقي ${prod.stockQuantity} وحدة من ${prod.name} (حد إعادة الطلب: ${prod.reorderPoint})`,
        relatedProductSku: prod.sku,
        timestamp: nowMs,
      },
      nextOrders: input.orders,
      nextCustomers: input.customers,
      nextProducts: input.products,
      nextOrderSeq: input.nextOrderSeq,
      nextCustomerSeq: input.nextCustomerSeq,
      nextEventSeq,
      revenueDelta: 0,
      orderCreated: false,
    };
  }

  // 7. NEW_CUSTOMER (or fallback)
  const { id: custId, nextSeq: nextCustomerSeq } = uniqueId(
    'CUST-SIM-',
    input.nextCustomerSeq,
    existingCustomerIds,
  );
  const first = pickRandom(SIM_FIRST, rng);
  const last = pickRandom(SIM_LAST, rng);
  const country = pickRandom(SIM_COUNTRIES, rng);
  const newCustomer: CustomerRecord = {
    id: custId,
    name: `${first} ${last}`,
    email: `${first.toLowerCase()}.${last.toLowerCase()}.${nextCustomerSeq}@example.com`,
    country,
    joinedAt: new Date(REFERENCE_NOW.getTime()),
  };

  return {
    event: {
      id: eventId,
      type: 'NEW_CUSTOMER',
      category: 'Customers',
      titleEn: `New customer registered`,
      titleAr: `تسجيل عميل جديد`,
      descriptionEn: `${newCustomer.name} (${custId}) joined from ${country}`,
      descriptionAr: `انضم ${newCustomer.name} (${custId}) من ${country}`,
      relatedCustomerId: custId,
      timestamp: nowMs,
    },
    nextOrders: input.orders,
    nextCustomers: [newCustomer, ...input.customers],
    nextProducts: input.products,
    nextOrderSeq: input.nextOrderSeq,
    nextCustomerSeq,
    nextEventSeq,
    revenueDelta: 0,
    orderCreated: false,
  };
}
