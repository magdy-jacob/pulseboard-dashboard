import type { CustomerRecord, Order, ProductCatalogItem } from '@/lib/types';

export type SimulationStatusState = 'idle' | 'running' | 'paused';

export type SimulationSpeed = 'slow' | 'normal' | 'fast';

export type SimulationActivityProfile = 'realistic' | 'high';

export type SimulationEventType =
  | 'NEW_ORDER'
  | 'PAYMENT_RECEIVED'
  | 'ORDER_CANCELLED'
  | 'NEW_CUSTOMER'
  | 'STOCK_WARNING'
  | 'ORDER_SHIPPED'
  | 'ORDER_DELIVERED';

export type SimulationEventCategory = 'Orders' | 'Payments' | 'Customers' | 'Inventory' | 'Fulfillment';

export interface SimulationEvent {
  id: string;
  type: SimulationEventType;
  category: SimulationEventCategory;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  relatedOrderId?: string;
  relatedProductSku?: string;
  relatedCustomerId?: string;
  amountDelta?: number;
  timestamp: number; // wall-clock ms for relative time display
}

export interface SimulationPreferences {
  speed: SimulationSpeed;
  activityProfile: SimulationActivityProfile;
  minIntervalMs: number;
  maxIntervalMs: number;
  enabledEventTypes: SimulationEventType[];
  maxFeedSize: number;
}

export interface SimulationMetrics {
  eventsGenerated: number;
  ordersGenerated: number;
  revenueGenerated: number;
  elapsedSeconds: number;
  lastEventAt: number | null;
}

export interface SimulationStoreData {
  orders: Order[];
  customers: CustomerRecord[];
  products: ProductCatalogItem[];
}

export interface SimulationState {
  status: SimulationStatusState;
  events: SimulationEvent[];
  metrics: SimulationMetrics;
  nextOrderSeq: number;
  nextCustomerSeq: number;
  nextEventSeq: number;
}

export interface GeneratedEventResult {
  event: SimulationEvent;
  nextOrders: Order[];
  nextCustomers: CustomerRecord[];
  nextProducts: ProductCatalogItem[];
  nextOrderSeq: number;
  nextCustomerSeq: number;
  nextEventSeq: number;
  revenueDelta: number;
  orderCreated: boolean;
}
