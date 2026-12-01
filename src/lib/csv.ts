import { CATEGORIES, PRODUCTS_CATALOG, STATUSES } from './data';
import type { Category, Order, OrderStatus } from './types';

export function escapeCsvCell(val: string | number | null | undefined): string {
  const s = val === null || val === undefined ? '' : String(val);
  if (s.includes('"') || s.includes(',') || s.includes('\n') || s.includes('\r')) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function buildCsvContent(headers: string[], rows: (string | number)[][]): string {
  const lines = [headers.map(escapeCsvCell).join(',')];
  for (const row of rows) {
    lines.push(row.map(escapeCsvCell).join(','));
  }
  return `\uFEFF${lines.join('\r\n')}`;
}

export function downloadTextFile(filename: string, content: string, mime = 'text/csv;charset=utf-8;') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseCsvText(raw: string): { headers: string[]; rows: string[][] } {
  const text = raw.replace(/^\uFEFF/, '').trim();
  if (!text) return { headers: [], rows: [] };

  const parsedRows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) parsedRows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) parsedRows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }

  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) parsedRows.push(row);

  if (parsedRows.length === 0) return { headers: [], rows: [] };
  const [headers, ...rows] = parsedRows;
  return { headers, rows };
}

export const SAMPLE_IMPORT_CSV = `customer,email,product,category,amount,quantity,status,date
Nadia Mansour,nadia.mansour@example.com,Aurora Wireless Headphones,Electronics,378,2,Delivered,2026-11-28
Tariq Hassan,tariq.hassan@example.com,Drift Running Sneakers,Apparel,140,1,Shipped,2026-11-29
Salma Adel,salma.adel@example.com,Lumen Desk Lamp,Home & Living,170,2,Processing,2026-11-30
Invalid Zero Amount,bad@example.com,Glow Vitamin C Serum,Beauty,-15,1,Delivered,2026-11-27
Nadia Mansour,nadia.mansour@example.com,Aurora Wireless Headphones,Electronics,378,2,Delivered,2026-11-28`;

export type ImportFieldKey =
  | 'customer'
  | 'email'
  | 'product'
  | 'category'
  | 'amount'
  | 'quantity'
  | 'status'
  | 'date';

export type ColumnMapping = Record<ImportFieldKey, string>;

export interface ValidatedImportRow {
  rowIndex: number;
  valid: boolean;
  isDuplicate: boolean;
  errors: string[];
  order?: Order;
}

export function guessColumnMapping(headers: string[]): ColumnMapping {
  const find = (patterns: string[]) =>
    headers.find((h) => patterns.some((p) => h.toLowerCase().includes(p))) ?? '';

  return {
    customer: find(['customer', 'name', 'client']),
    email: find(['email', 'mail']),
    product: find(['product', 'item', 'sku']),
    category: find(['category', 'cat']),
    amount: find(['amount', 'total', 'price', 'revenue']),
    quantity: find(['qty', 'quantity', 'units']),
    status: find(['status', 'state']),
    date: find(['date', 'day', 'created']),
  };
}

export function validateMappedRows(
  headers: string[],
  rows: string[][],
  mapping: ColumnMapping,
  existingOrders: Order[],
): ValidatedImportRow[] {
  const indexOf = (colName: string) => (colName ? headers.indexOf(colName) : -1);
  const seenSignatures = new Set<string>(
    existingOrders.map(
      (o) => `${o.customer.toLowerCase()}|${o.product.toLowerCase()}|${Math.round(o.amount)}|${o.date.toISOString().slice(0, 10)}`,
    ),
  );

  return rows.map((row, idx) => {
    const get = (field: ImportFieldKey) => {
      const colIdx = indexOf(mapping[field]);
      return colIdx >= 0 ? (row[colIdx] ?? '').trim() : '';
    };

    const errors: string[] = [];
    const customer = get('customer');
    const emailRaw = get('email');
    const product = get('product');
    const categoryRaw = get('category');
    const amountRaw = get('amount');
    const qtyRaw = get('quantity');
    const statusRaw = get('status');
    const dateRaw = get('date');

    if (!customer) errors.push('Missing customer name');
    if (!product) errors.push('Missing product name');

    const amount = Number(amountRaw.replace(/[^0-9.-]/g, ''));
    if (!amountRaw || Number.isNaN(amount) || amount <= 0) {
      errors.push('Invalid amount (must be > 0)');
    }

    const quantity = qtyRaw ? Math.max(1, Math.round(Number(qtyRaw))) : 1;
    if (qtyRaw && (Number.isNaN(Number(qtyRaw)) || Number(qtyRaw) <= 0)) {
      errors.push('Invalid quantity');
    }

    const parsedDate = dateRaw ? new Date(`${dateRaw}T12:00:00Z`) : new Date('2026-11-30T12:00:00Z');
    if (dateRaw && Number.isNaN(parsedDate.getTime())) {
      errors.push('Invalid date format');
    }

    const matchedCatalog =
      PRODUCTS_CATALOG.find((p) => p.name.toLowerCase() === product.toLowerCase()) ?? PRODUCTS_CATALOG[0];

    const category: Category = CATEGORIES.includes(categoryRaw as Category)
      ? (categoryRaw as Category)
      : matchedCatalog.category;

    const status: OrderStatus = STATUSES.includes(statusRaw as OrderStatus)
      ? (statusRaw as OrderStatus)
      : 'Delivered';

    const sig = `${customer.toLowerCase()}|${product.toLowerCase()}|${Math.round(amount)}|${(Number.isNaN(parsedDate.getTime()) ? 'invalid' : parsedDate.toISOString().slice(0, 10))}`;
    const isDuplicate = seenSignatures.has(sig);
    if (isDuplicate) {
      errors.push('Duplicate order record');
    } else if (errors.length === 0) {
      seenSignatures.add(sig);
    }

    const valid = errors.length === 0;
    if (!valid) {
      return { rowIndex: idx + 1, valid: false, isDuplicate, errors };
    }

    const unitPrice = Math.round((amount / quantity) * 100) / 100;
    const order: Order = {
      id: `IMP-${2001 + idx}`,
      customerId: `CUST-IMP-${100 + idx}`,
      customer,
      email: emailRaw || `${customer.toLowerCase().replace(/[^a-z0-9]/g, '.')}@example.com`,
      product,
      sku: matchedCatalog.sku,
      category,
      items: [
        {
          sku: matchedCatalog.sku,
          product,
          category,
          quantity,
          unitPrice,
          unitCost: matchedCatalog.cost,
          lineTotal: amount,
        },
      ],
      amount: Math.round(amount * 100) / 100,
      costTotal: Math.round(matchedCatalog.cost * quantity * 100) / 100,
      quantity,
      status,
      paymentMethod: 'Credit Card',
      salesChannel: 'Web Store',
      date: parsedDate,
      country: 'Egypt',
      isImported: true,
    };

    return { rowIndex: idx + 1, valid: true, isDuplicate: false, errors: [], order };
  });
}
