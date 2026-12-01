'use client';

import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Printer,
  RotateCcw,
  Upload,
} from 'lucide-react';
import { fmtCurrency, fmtDate, fmtNumber, fmtPercent, REFERENCE_NOW } from '@/lib/data';
import {
  computeCustomerProfiles,
  computeKpis,
  computeProductPerformance,
  filterOrders,
  getPeriodBounds,
  previousPeriodOrders,
  revenueBySalesChannel,
} from '@/lib/analytics';
import {
  buildCsvContent,
  ColumnMapping,
  downloadTextFile,
  guessColumnMapping,
  ImportFieldKey,
  parseCsvText,
  SAMPLE_IMPORT_CSV,
  validateMappedRows,
} from '@/lib/csv';
import { useI18n } from '@/lib/i18n';
import { useWorkspace } from '@/components/WorkspaceContext';
import { useFilters } from '@/components/FilterContext';
import { Filters } from '@/components/Filters';
import { useToast } from '@/components/ToastProvider';

type ReportType = 'sales' | 'revenue' | 'orders' | 'customers' | 'products' | 'inventory';

export default function ReportsPage() {
  const { t, locale } = useI18n();
  const filters = useFilters();
  const { orders, customers, productsCatalog, importedCount, rfmThresholds, importCsvOrders, clearImportedOrders } = useWorkspace();
  const { toast } = useToast();

  const [mainTab, setMainTab] = useState<'builder' | 'import'>('builder');
  const [reportType, setReportType] = useState<ReportType>('sales');

  // CSV Import 6-step wizard state
  const [importStep, setImportStep] = useState(0);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [csvRows, setCsvRows] = useState<string[][]>([]);
  const [mapping, setMapping] = useState<ColumnMapping>({
    customer: '',
    email: '',
    product: '',
    category: '',
    amount: '',
    quantity: '',
    status: '',
    date: '',
  });

  const currentOrders = useMemo(() => filterOrders(orders, filters), [orders, filters]);
  const prevOrders = useMemo(() => previousPeriodOrders(orders, filters), [orders, filters]);
  const bounds = useMemo(() => getPeriodBounds(filters), [filters]);
  const kpis = useMemo(
    () => computeKpis(currentOrders, prevOrders, filters, orders, locale),
    [currentOrders, prevOrders, filters, orders, locale],
  );
  const customersList = useMemo(
    () => computeCustomerProfiles(orders, rfmThresholds, customers),
    [orders, rfmThresholds, customers],
  );
  const products = useMemo(
    () => computeProductPerformance(currentOrders, prevOrders, bounds.days, productsCatalog),
    [currentOrders, prevOrders, bounds.days, productsCatalog],
  );
  const channels = useMemo(() => revenueBySalesChannel(currentOrders), [currentOrders]);

  const reportPayload = useMemo(() => {
    if (reportType === 'orders' || reportType === 'sales') {
      return {
        headers: ['Order ID', 'Customer', 'Product', 'Category', 'Status', 'Payment', 'Channel', 'Date', 'Amount'],
        rows: currentOrders.slice(0, 50).map((o) => [
          o.id,
          o.customer,
          o.product,
          o.category,
          o.status,
          o.paymentMethod,
          o.salesChannel,
          o.date.toISOString().slice(0, 10),
          o.amount,
        ]),
      };
    }
    if (reportType === 'revenue') {
      return {
        headers: ['Channel', 'Orders', 'Revenue'],
        rows: channels.map((c) => [c.channel, c.orders, c.revenue]),
      };
    }
    if (reportType === 'customers') {
      return {
        headers: ['Customer ID', 'Name', 'Email', 'Orders', 'Total Spent', 'Segment', 'Status'],
        rows: customersList.slice(0, 50).map((c) => [
          c.id,
          c.name,
          c.email,
          c.totalOrders,
          c.totalSpent,
          c.segment,
          c.status,
        ]),
      };
    }
    if (reportType === 'products') {
      return {
        headers: ['SKU', 'Product', 'Category', 'Units', 'Revenue', 'Cost', 'Profit', 'Margin %'],
        rows: products.map((p) => [
          p.sku,
          p.name,
          p.category,
          p.unitsSold,
          p.revenue,
          p.totalCost,
          p.profit,
          p.profitMargin,
        ]),
      };
    }
    return {
      headers: ['SKU', 'Product', 'Stock Qty', 'Reorder Point', 'Avg Daily Sales', 'Days Left', 'Status'],
      rows: products.map((p) => [
        p.sku,
        p.name,
        p.stockQuantity,
        p.reorderPoint,
        p.avgDailySales,
        p.daysUntilStockout ?? 'Stable',
        p.stockStatus,
      ]),
    };
  }, [reportType, currentOrders, channels, customersList, products]);

  function handleExportCsv() {
    const csv = buildCsvContent(reportPayload.headers, reportPayload.rows);
    downloadTextFile(`pulseboard-${reportType}-report.csv`, csv);
    toast(t.toasts.csvExported);
  }

  function handlePrintPdf() {
    window.print();
  }

  function loadRawCsv(text: string) {
    const parsed = parseCsvText(text);
    setCsvHeaders(parsed.headers);
    setCsvRows(parsed.rows);
    setMapping(guessColumnMapping(parsed.headers));
    if (parsed.headers.length > 0) setImportStep(1);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        loadRawCsv(reader.result);
      }
    };
    reader.readAsText(file);
  }

  const validated = useMemo(
    () => (csvHeaders.length > 0 ? validateMappedRows(csvHeaders, csvRows, mapping, orders) : []),
    [csvHeaders, csvRows, mapping, orders],
  );
  const validRows = validated.filter((r) => r.valid && r.order);
  const rejectedRows = validated.filter((r) => !r.valid);
  const duplicateRows = validated.filter((r) => r.isDuplicate);

  function handleConfirmImport() {
    const newOrders = validRows.map((r) => r.order!).filter(Boolean);
    if (newOrders.length === 0) return;
    importCsvOrders(newOrders);
    toast(t.reportsPage.importFlow.importedSuccess.replace('{n}', String(newOrders.length)));
    setImportStep(0);
    setCsvHeaders([]);
    setCsvRows([]);
  }

  const mappingFields: ImportFieldKey[] = [
    'customer',
    'email',
    'product',
    'category',
    'amount',
    'quantity',
    'status',
    'date',
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4 print:hidden">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/25 bg-orange-500/10 px-3 py-1 text-xs font-semibold text-orange-500">
            <FileSpreadsheet size={12} />
            {t.reportsPage.eyebrow}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            {t.reportsPage.title}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-500 dark:text-zinc-400">
            {t.reportsPage.subtitle}
          </p>
        </motion.div>

        <div className="flex rounded-xl border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          {(['builder', 'import'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setMainTab(tab)}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition-colors ${
                mainTab === tab
                  ? 'bg-orange-500 text-white shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
              }`}
            >
              {t.reportsPage.tabs[tab]}
            </button>
          ))}
        </div>
      </div>

      {mainTab === 'builder' && (
        <>
          <div className="print:hidden">
            <Filters />
          </div>

          {/* Builder Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 print:hidden">
            <label className="flex items-center gap-2 text-xs font-semibold">
              <span className="text-zinc-500 dark:text-zinc-400">{t.reportsPage.builder.selectType}:</span>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className="h-9 rounded-xl border border-zinc-200 bg-transparent px-3 text-xs font-semibold dark:border-zinc-800"
              >
                {(['sales', 'revenue', 'orders', 'customers', 'products', 'inventory'] as const).map((rt) => (
                  <option key={rt} value={rt}>{t.reportsPage.builder.types[rt]}</option>
                ))}
              </select>
            </label>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-orange-500 px-4 text-xs font-semibold text-white hover:bg-orange-400"
              >
                <Download size={14} /> {t.reportsPage.builder.exportCsv}
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-4 text-xs font-semibold text-zinc-800 hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200"
              >
                <Printer size={14} /> {t.reportsPage.builder.exportPdf}
              </button>
            </div>
          </div>

          {/* Printable / Preview Sheet */}
          <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 print:border-0 print:p-0 print:shadow-none">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-200 pb-5 dark:border-zinc-800">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                  {t.reportsPage.builder.previewTitle} · PulseBoard
                </p>
                <h2 className="font-display mt-1 text-2xl font-bold">
                  {t.reportsPage.builder.types[reportType]}
                </h2>
              </div>
              <div className="text-xs text-zinc-500 dark:text-zinc-400">
                <p>
                  {t.reportsPage.builder.generatedOn}: {fmtDate(REFERENCE_NOW, locale)}
                </p>
                <p>
                  {t.reportsPage.builder.periodLabel}: {t.filters.ranges[filters.range]} ·{' '}
                  {t.reportsPage.builder.recordsCount}: {fmtNumber(reportPayload.rows.length, locale)}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {kpis.map((k) => (
                <div key={k.label} className="rounded-xl border border-zinc-200/80 bg-zinc-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-950/60">
                  <p className="text-[11px] text-zinc-500">{t.kpis[k.label]}</p>
                  <p className="font-display mt-1 text-base font-bold">
                    {k.format === 'currency'
                      ? fmtCurrency(k.value, locale)
                      : k.format === 'percent'
                        ? fmtPercent(k.value, locale, 1)
                        : fmtNumber(k.value, locale)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full text-start text-xs">
                <thead>
                  <tr className="border-b border-zinc-200 uppercase text-zinc-400 dark:border-zinc-800">
                    {reportPayload.headers.map((h) => (
                      <th key={h} className="px-3 py-2.5 text-start font-semibold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reportPayload.rows.slice(0, 20).map((r, rIdx) => (
                    <tr key={rIdx} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60">
                      {r.map((cell, cIdx) => (
                        <td key={cIdx} className="px-3 py-2.5 text-zinc-700 dark:text-zinc-300">
                          {String(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      {mainTab === 'import' && (
        <section className="peak-surface rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
          {/* 6-step progress stepper */}
          <div className="mb-6 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
            {t.reportsPage.importFlow.steps.map((label, idx) => (
              <div
                key={label}
                className={`rounded-xl border px-3 py-2 text-center text-xs font-semibold ${
                  idx === importStep
                    ? 'border-orange-500 bg-orange-500 text-white'
                    : idx < importStep
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-zinc-200 text-zinc-400 dark:border-zinc-800'
                }`}
              >
                {label}
              </div>
            ))}
          </div>

          {importStep === 0 && (
            <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-zinc-300 p-10 text-center dark:border-zinc-700">
              <Upload size={28} className="text-orange-500" />
              <p className="font-display text-base font-bold">{t.reportsPage.importFlow.dropTitle}</p>
              <div className="flex flex-wrap justify-center gap-3">
                <label className="cursor-pointer rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-semibold text-white hover:bg-orange-400">
                  {t.reportsPage.importFlow.uploadBtn}
                  <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={() => {
                    loadRawCsv(SAMPLE_IMPORT_CSV);
                    toast(t.toasts.demoLoaded, 'info');
                  }}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800"
                >
                  {t.reportsPage.importFlow.loadSampleBtn}
                </button>
                <button
                  type="button"
                  onClick={() => downloadTextFile('pulseboard-import-template.csv', SAMPLE_IMPORT_CSV)}
                  className="rounded-xl border border-zinc-200 px-4 py-2.5 text-xs font-semibold hover:border-orange-500 hover:text-orange-500 dark:border-zinc-800"
                >
                  {t.reportsPage.importFlow.downloadTemplateBtn}
                </button>
              </div>
              {importedCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    clearImportedOrders();
                    toast(t.toasts.workspaceReset);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 hover:underline"
                >
                  <RotateCcw size={13} /> {t.reportsPage.importFlow.resetImportedBtn} ({importedCount})
                </button>
              )}
            </div>
          )}

          {importStep === 1 && (
            <div className="space-y-4">
              <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
                <table className="w-full text-start text-xs">
                  <thead>
                    <tr className="border-b border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950">
                      {csvHeaders.map((h) => (
                        <th key={h} className="px-3 py-2 text-start font-bold">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {csvRows.slice(0, 10).map((r, i) => (
                      <tr key={i} className="border-b border-zinc-100 last:border-0 dark:border-zinc-800/60">
                        {r.map((c, j) => (
                          <td key={j} className="px-3 py-2">{c}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setImportStep(0)} className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-800">
                  {t.reportsPage.importFlow.backBtn}
                </button>
                <button type="button" onClick={() => setImportStep(2)} className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white">
                  {t.reportsPage.importFlow.nextBtn}
                </button>
              </div>
            </div>
          )}

          {importStep === 2 && (
            <div className="space-y-4">
              <h3 className="font-display text-base font-bold">{t.reportsPage.importFlow.mappingTitle}</h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {mappingFields.map((field) => (
                  <label key={field} className="rounded-xl border border-zinc-200 p-3 text-xs dark:border-zinc-800">
                    <span className="block font-semibold text-zinc-600 dark:text-zinc-300">
                      {t.reportsPage.importFlow.fields[field]}
                    </span>
                    <select
                      value={mapping[field]}
                      onChange={(e) => setMapping((m) => ({ ...m, [field]: e.target.value }))}
                      className="mt-1.5 h-8 w-full rounded-lg border border-zinc-200 bg-transparent px-2 text-xs dark:border-zinc-800"
                    >
                      <option value="">—</option>
                      {csvHeaders.map((h) => (
                        <option key={h} value={h}>{h}</option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setImportStep(1)} className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-800">
                  {t.reportsPage.importFlow.backBtn}
                </button>
                <button type="button" onClick={() => setImportStep(3)} className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white">
                  {t.reportsPage.importFlow.nextBtn}
                </button>
              </div>
            </div>
          )}

          {importStep === 3 && (
            <div className="space-y-4">
              <div className="space-y-2">
                {validated.map((v) => (
                  <div
                    key={v.rowIndex}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                      v.valid
                        ? 'border-emerald-500/30 bg-emerald-500/[0.05]'
                        : 'border-red-500/30 bg-red-500/[0.05]'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-semibold">
                      {v.valid ? (
                        <CheckCircle2 size={14} className="text-emerald-500" />
                      ) : (
                        <AlertCircle size={14} className="text-red-500" />
                      )}
                      Row #{v.rowIndex}: {v.order ? `${v.order.customer} · $${v.order.amount}` : v.errors.join(', ')}
                    </span>
                    <span className="font-mono text-[11px]">{v.valid ? 'OK' : 'REJECTED'}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setImportStep(2)} className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-800">
                  {t.reportsPage.importFlow.backBtn}
                </button>
                <button type="button" onClick={() => setImportStep(4)} className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white">
                  {t.reportsPage.importFlow.nextBtn}
                </button>
              </div>
            </div>
          )}

          {importStep === 4 && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <p className="text-xs text-zinc-400">{t.reportsPage.importFlow.validationSummary.total}</p>
                  <p className="font-display mt-1 text-2xl font-bold">{validated.length}</p>
                </div>
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4">
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">{t.reportsPage.importFlow.validationSummary.valid}</p>
                  <p className="font-display mt-1 text-2xl font-bold text-emerald-500">{validRows.length}</p>
                </div>
                <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4">
                  <p className="text-xs text-red-600 dark:text-red-400">{t.reportsPage.importFlow.validationSummary.rejected}</p>
                  <p className="font-display mt-1 text-2xl font-bold text-red-500">{rejectedRows.length}</p>
                </div>
                <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4">
                  <p className="text-xs text-amber-600 dark:text-amber-400">{t.reportsPage.importFlow.validationSummary.duplicates}</p>
                  <p className="font-display mt-1 text-2xl font-bold text-amber-500">{duplicateRows.length}</p>
                </div>
              </div>
              <div className="flex justify-between">
                <button type="button" onClick={() => setImportStep(3)} className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-800">
                  {t.reportsPage.importFlow.backBtn}
                </button>
                <button type="button" onClick={() => setImportStep(5)} className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-semibold text-white">
                  {t.reportsPage.importFlow.nextBtn}
                </button>
              </div>
            </div>
          )}

          {importStep === 5 && (
            <div className="space-y-4 text-center">
              <CheckCircle2 size={34} className="mx-auto text-emerald-500" />
              <p className="font-display text-lg font-bold">
                {validRows.length} {t.reportsPage.importFlow.validationSummary.valid}
              </p>
              <div className="flex justify-center gap-3">
                <button type="button" onClick={() => setImportStep(4)} className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-semibold dark:border-zinc-800">
                  {t.reportsPage.importFlow.backBtn}
                </button>
                <button
                  type="button"
                  disabled={validRows.length === 0}
                  onClick={handleConfirmImport}
                  className="rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-40"
                >
                  {t.reportsPage.importFlow.confirmBtn}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
