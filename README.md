# PulseBoard — E-commerce Intelligence & Decision Workspace

> **"See Beyond Your Store's Numbers."**
> A frontend-only interactive SaaS analytics platform built with Next.js 16, React 19, TypeScript, Tailwind CSS v4, Motion, Recharts, and Three.js.

**Live Demo Mode:** Every dataset, RFM cohort, forecast, decision insight, and simulation runs locally in the browser on deterministic demo data with zero external backend, databases, or real payment APIs.

---

## Core Features

### 1. Product Landing Showcase (`/`)

- Bilingual hero introducing PulseBoard's three-part decision framework (_What happened? Why did it happen? What should I do next?_)
- Interactive product preview tabs (Overview KPIs, Fernly Kanban, Orders Explorer)
- Architectural data-flow diagram and transparent Demo Mode disclaimer

### 2. Overview Intelligence (`/dashboard`)

- **6 Live KPIs** with Peak-style self-drawing sparklines, period comparisons, and metric tooltips: Revenue, Orders, Average Order Value, Customers, Cancellation Rate, Returning Customer Rate
- **Date Range Filtering**: Today, 7d, 30d, 90d, This Month, Last Month, 12m, and Custom Range pickers
- **Store Performance Score (0–100)**: Explainable weighted scoring across Revenue Growth, Order Growth, Cancellation Control, Returning Rate, and AOV Health
- **Multi-Dimension Analytics**: Revenue & Orders over time (Daily / Weekly / Monthly), by Category, Payment Method, Sales Channel, Top Products, and a Three.js 3D Weekly Revenue Scene
- **Fernly Bento Workspace**: Bento Overview, Drag-and-Drop Order Kanban Board, Sliding Month Calendar, and Live Controls

### 3. Customer Intelligence & RFM (`/customers`)

- **120 Customer Profiles** linked relationally to orders
- **Genuine RFM Segmentation**: Configurable Recency, Frequency, and Monetary thresholds classifying customers across 9 cohorts (_Champions, Loyal Customers, Potential Loyalists, New Customers, Promising Customers, At Risk, Cannot Lose Them, Hibernating, Lost Customers_)
- Searchable, sortable, paginated directory with an interactive **Customer Detail Drawer**

### 4. Product & Inventory Intelligence (`/products`)

- **24 Catalog SKUs** with Revenue, Cost, Profit, Profit Margin %, Velocity classification, and simulated Stockout Runway (`Days Until Stockout`)
- Best vs Worst performer analysis and an automated **Product Opportunity Finder**

### 5. Decision Center (`/insights`)

- Generates prioritized (`Critical`, `High`, `Medium`, `Low`) business recommendations directly from calculated anomalies, inventory depletion, cancellation drivers, and RFM cohorts
- Local persistence for `Mark Read`, `Resolve`, `Dismiss`, plus an **Insight Detail Drawer** with evidence charts

### 6. What Changed? (`/analytics`)

- Period-over-period comparison table across all 6 core KPIs
- Automated detection of largest positive/negative shifts, fastest-growing product, weakest category, and a **Revenue Waterfall Bridge**

### 7. Statistical Revenue Forecasting (`/forecasting`)

- 7-Day, 30-Day, and 90-Day projections blending Linear Regression with a 14-day Weighted Moving Average and an 80% residual confidence interval band

### 8. What-If Scenario Simulator (`/simulator`)

- Interactive sliders & numeric inputs for Order Growth, AOV Change, Cancellation Rate, Cost Delta, Price Delta, and Marketing Spend comparing Baseline vs Simulated Revenue and Profit

### 9. Global Command Palette (`Ctrl + K`) & Bilingual RTL/LTR

- Instant search across pages, orders, customers, products, and quick actions
- Full **Arabic (`RTL`)** and **English (`LTR`)** localization with Cairo & Plus Jakarta Sans typography, plus Light & Dark modes

### 10. Report Builder & Local CSV Import Demo (`/reports`)

- Export CSV (UTF-8 BOM) or Print/Save PDF reports reflecting active filters
- 6-step local CSV Import Wizard (Upload → Preview → Map Columns → Validate & Detect Duplicates → Summary → Confirm) that updates the local dataset, with full **Reset Demo Workspace** in `/settings`

---

## Technology Stack

- **Framework:** Next.js 16.4 (App Router, Turbopack, Cache Components)
- **UI & Language:** React 19.3, TypeScript 5, Tailwind CSS v4
- **Charts & 3D:** Recharts 3, Three.js, `@react-three/fiber`, `@react-three/drei`
- **Motion & Icons:** Motion (`motion/react`), Lucide React

---

## Architecture & Demo Data Model

- `src/lib/types.ts`: Strict TypeScript interfaces for relational entities (`CustomerRecord`, `ProductCatalogItem`, `Order`, `OrderItem`, `Insight`, etc.)
- `src/lib/data.ts`: Seeded deterministic generator (`mulberry32`) producing 120 customers, 24 SKUs, and 280 orders anchored to `REFERENCE_NOW`
- `src/lib/analytics.ts`: Pure TypeScript calculation services (KPIs, Store Score, RFM, Product Inventory, Decision Insights, What Changed, Forecasting, Simulator)
- `src/lib/csv.ts`: RFC-4180 CSV parser, exporter, and row validation engine
- `src/components/WorkspaceContext.tsx`: `localStorage`-backed client persistence with `useSyncExternalStore`

---

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To run verification checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## Author

**Magdy Jacob**
