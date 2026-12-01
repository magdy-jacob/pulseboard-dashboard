export type Category = 'Electronics' | 'Apparel' | 'Home & Living' | 'Beauty' | 'Sports';
export type OrderStatus = 'Delivered' | 'Shipped' | 'Processing' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';
export type PaymentMethod = 'Credit Card' | 'Apple Pay' | 'Cash on Delivery' | 'Bank Transfer';
export type SalesChannel = 'Web Store' | 'Mobile App' | 'Instagram Shop' | 'Marketplace';

export type RangeKey =
  | 'today'
  | '7d'
  | '30d'
  | '90d'
  | 'thisMonth'
  | 'lastMonth'
  | '12m'
  | 'custom';

export interface ProductCatalogItem {
  sku: string;
  name: string;
  category: Category;
  price: number;
  cost: number;
  stockQuantity: number;
  reorderPoint: number;
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  country: string;
  joinedAt: Date;
}

export interface OrderItem {
  sku: string;
  product: string;
  category: Category;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  lineTotal: number;
}

export interface Order {
  id: string;
  customerId: string;
  customer: string;
  email: string;
  product: string;
  sku: string;
  category: Category;
  items: OrderItem[];
  subtotal?: number;
  discount?: number;
  shippingCost?: number;
  amount: number;
  costTotal: number;
  quantity: number;
  status: OrderStatus;
  paymentStatus?: PaymentStatus;
  paymentMethod: PaymentMethod;
  salesChannel: SalesChannel;
  date: Date;
  country: string;
  isImported?: boolean;
  isSimulated?: boolean;
}

export interface Filters {
  range: RangeKey;
  customStart: string;
  customEnd: string;
  category: Category | 'All';
  status: OrderStatus | 'All';
}

export type KpiKey =
  | 'Total revenue'
  | 'Orders'
  | 'Avg. order value'
  | 'Customers'
  | 'Cancellation rate'
  | 'Returning rate';

export interface SparkPoint {
  label: string;
  value: number;
}

export interface Kpi {
  label: KpiKey;
  value: number;
  previousValue: number;
  format: 'currency' | 'number' | 'percent';
  change: number | null;
  sparkline: SparkPoint[];
  invertTrend?: boolean;
}

export interface StoreScoreDimension {
  key: 'revenueGrowth' | 'orderGrowth' | 'cancellationControl' | 'returningRate' | 'aovHealth';
  score: number;
  weight: number;
  weightedContribution: number;
  actualLabel: string;
  targetLabel: string;
}

export interface StorePerformanceScore {
  overall: number;
  grade: 'A' | 'B' | 'C' | 'D';
  dimensions: StoreScoreDimension[];
  opportunities: string[];
}

export type RfmSegmentKey =
  | 'Champions'
  | 'Loyal Customers'
  | 'Potential Loyalists'
  | 'New Customers'
  | 'Promising Customers'
  | 'At Risk'
  | 'Cannot Lose Them'
  | 'Hibernating'
  | 'Lost Customers';

export interface RfmThresholds {
  recentDaysHot: number;
  recentDaysWarm: number;
  recentDaysCool: number;
  freqHigh: number;
  freqMid: number;
  monetaryHigh: number;
  monetaryMid: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  country: string;
  totalOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  totalSpent: number;
  avgOrderValue: number;
  firstPurchase: Date | null;
  lastPurchase: Date | null;
  recencyDays: number;
  rScore: number;
  fScore: number;
  mScore: number;
  segment: RfmSegmentKey;
  status: 'Active' | 'At Risk' | 'Inactive';
  favoriteCategory: Category;
  orders: Order[];
}

export interface RfmSegmentSummary {
  segment: RfmSegmentKey;
  count: number;
  revenue: number;
  revenueShare: number;
  avgLtv: number;
}

export interface ProductPerformance {
  sku: string;
  name: string;
  category: Category;
  price: number;
  cost: number;
  unitsSold: number;
  cancelledUnits: number;
  revenue: number;
  totalCost: number;
  profit: number;
  profitMargin: number;
  stockQuantity: number;
  reorderPoint: number;
  avgDailySales: number;
  daysUntilStockout: number | null;
  inventoryTurnover: number;
  stockStatus: 'Healthy' | 'Low Stock' | 'Critical' | 'Overstocked';
  velocity: 'Fast' | 'Steady' | 'Slow';
  trendPct: number | null;
}

export interface ProductOpportunity {
  id: string;
  sku: string;
  productName: string;
  type: 'surge' | 'decline' | 'lowStock' | 'highCancel' | 'lowMargin';
  metricValue: string;
  supportingDetail: string;
}

export type InsightPriority = 'Critical' | 'High' | 'Medium' | 'Low';
export type InsightCategory = 'Revenue' | 'Orders' | 'Customers' | 'Products' | 'Inventory' | 'Operations';
export type InsightState = 'unread' | 'read' | 'resolved' | 'dismissed';

export interface Insight {
  id: string;
  titleKey: string;
  titleEn: string;
  titleAr: string;
  priority: InsightPriority;
  category: InsightCategory;
  metrics: { labelEn: string; labelAr: string; value: string }[];
  whyItMattersEn: string;
  whyItMattersAr: string;
  recommendedActionEn: string;
  recommendedActionAr: string;
  expectedImpactEn: string | null;
  expectedImpactAr: string | null;
  relatedEntity?: { type: 'product' | 'customer' | 'order'; id: string; label: string };
  createdAt: string;
  impactScore: number;
  chartSeries: { label: string; current: number; previous: number }[];
}

export interface PeriodComparisonMetric {
  key: KpiKey;
  current: number;
  previous: number;
  absDiff: number;
  pctDiff: number | null;
  format: 'currency' | 'number' | 'percent';
  invertGood?: boolean;
}

export interface WhatChangedSummary {
  metrics: PeriodComparisonMetric[];
  largestPositive: PeriodComparisonMetric | null;
  largestNegative: PeriodComparisonMetric | null;
  fastestGrowingProduct: { name: string; currentRev: number; prevRev: number; pct: number } | null;
  biggestDecliningCategory: { category: Category; currentRev: number; prevRev: number; diff: number } | null;
  categoryContributions: { category: Category; current: number; previous: number; diff: number }[];
  waterfallSteps: { name: string; value: number; isTotal?: boolean }[];
}

export type ForecastHorizon = 7 | 30 | 90;

export interface ForecastPoint {
  label: string;
  actual: number | null;
  forecast: number | null;
  lower: number | null;
  upper: number | null;
  ordersForecast: number | null;
}

export interface ForecastResult {
  points: ForecastPoint[];
  projectedRevenue: number;
  projectedOrders: number;
  expectedMonthlyRevenue: number;
  confidenceLow: number;
  confidenceHigh: number;
  dailyTrendSlope: number;
  historicalAvgDaily: number;
}

export interface ScenarioInputs {
  orderGrowthPct: number;
  aovChangePct: number;
  cancellationRatePct: number;
  productCostDeltaPct: number;
  sellingPriceDeltaPct: number;
  marketingSpend: number;
}

export interface ScenarioOutputs {
  baselineRevenue: number;
  baselineOrders: number;
  baselineCost: number;
  baselineGrossProfit: number;
  baselineMarginPct: number;
  projectedRevenue: number;
  projectedOrders: number;
  projectedCost: number;
  projectedGrossProfit: number;
  projectedNetProfit: number;
  projectedMarginPct: number;
  revenueDiffPct: number;
  profitDiffPct: number;
}
