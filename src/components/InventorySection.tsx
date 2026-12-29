import { useMemo, useState } from 'react';
import { ArrowRightLeft, Download, PackageSearch } from 'lucide-react';
import { transferInventoryStock } from '../api/operationsService';
import type {
  Branch,
  CurrencyCode,
  InventoryItem,
  InventoryStatus,
} from '../types/operations.types';
import {
  convertFromEgp,
  exportToCsv,
  formatCurrency,
  formatNumber,
} from '../utils/formatters';

interface InventorySectionProps {
  items: InventoryItem[];
  branches: Branch[];
  currency?: CurrencyCode;
  onTransferComplete: () => void;
}

const STATUS_STYLES: Record<InventoryStatus, string> = {
  healthy:
    'bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:ring-emerald-500/30',
  low: 'bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:ring-amber-500/30',
  critical:
    'bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30',
  out_of_stock:
    'bg-slate-200/80 text-slate-700 ring-slate-300 dark:bg-slate-700/60 dark:text-slate-300 dark:ring-slate-600',
};

const STATUS_FILTERS: Array<{ value: 'ALL' | InventoryStatus; label: string }> = [
  { value: 'ALL', label: 'All Stock' },
  { value: 'critical', label: 'Critical' },
  { value: 'out_of_stock', label: 'Out of Stock' },
  { value: 'low', label: 'Low' },
  { value: 'healthy', label: 'Healthy' },
];

export function InventorySection({
  items,
  branches,
  currency = 'EGP',
  onTransferComplete,
}: InventorySectionProps) {
  const [statusFilter, setStatusFilter] = useState<'ALL' | InventoryStatus>('ALL');
  const [search, setSearch] = useState('');
  const [activeItem, setActiveItem] = useState<InventoryItem | null>(null);
  const [targetBranchId, setTargetBranchId] = useState('');
  const [transferQty, setTransferQty] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );

  const branchNameById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of branches) map[b.id] = `${b.code} · ${b.name}`;
    return map;
  }, [branches]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (statusFilter !== 'ALL' && item.status !== statusFilter) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, statusFilter, search]);

  function openTransfer(item: InventoryItem) {
    const fallbackTarget = branches.find((b) => b.id !== item.branchId)?.id ?? '';
    setActiveItem(item);
    setTargetBranchId(fallbackTarget);
    setTransferQty(Math.min(1, Math.max(0, item.quantity)));
    setFeedback(null);
  }

  async function handleTransferSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!activeItem || !targetBranchId) return;

    setSubmitting(true);
    setFeedback(null);
    try {
      await transferInventoryStock({
        itemId: activeItem.id,
        targetBranchId,
        quantity: transferQty,
      });
      setFeedback({
        type: 'ok',
        text: `Transferred ${transferQty} units of ${activeItem.sku}.`,
      });
      setActiveItem(null);
      onTransferComplete();
    } catch (err: unknown) {
      const msg = (err as { message?: string })?.message ?? 'Transfer failed';
      setFeedback({ type: 'err', text: msg });
    } finally {
      setSubmitting(false);
    }
  }

  function handleExportCsv() {
    exportToCsv(
      `branchops-inventory-${statusFilter.toLowerCase()}-${currency.toLowerCase()}.csv`,
      [
        'SKU',
        'Name',
        'Category',
        'Branch',
        'Quantity',
        'ReorderPoint',
        'UnitPrice',
        'Currency',
        'Status',
      ],
      filteredItems.map((item) => {
        const converted = convertFromEgp(item.unitPrice, currency);
        return [
          item.sku,
          item.name,
          item.category,
          branchNameById[item.branchId] ?? item.branchId,
          item.quantity,
          item.reorderPoint,
          currency === 'USD' ? Number(converted.toFixed(2)) : Math.round(converted),
          currency,
          item.status,
        ];
      })
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Inventory Monitor
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredItems.length} of {items.length} SKUs
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <PackageSearch className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search SKU or item..."
              className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap gap-1">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === f.value
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800/80 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          >
            <Download className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            Export CSV
          </button>
        </div>
      </div>

      {feedback && (
        <div
          className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
            feedback.type === 'ok'
              ? 'border-emerald-500/30 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/30 dark:text-emerald-200'
              : 'border-rose-500/30 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {activeItem && (
        <form
          onSubmit={handleTransferSubmit}
          className="mt-4 flex flex-wrap items-end gap-3 rounded-lg border border-violet-500/30 bg-violet-50/70 p-3 dark:border-violet-500/40 dark:bg-violet-950/20"
        >
          <div className="min-w-48">
            <p className="text-xs font-medium text-slate-900 dark:text-white">
              Transfer: {activeItem.name}
            </p>
            <p className="text-[11px] text-slate-600 dark:text-slate-400">
              From {branchNameById[activeItem.branchId]} · Available:{' '}
              {activeItem.quantity}
            </p>
          </div>

          <label className="text-xs text-slate-700 dark:text-slate-300">
            Target Branch
            <select
              value={targetBranchId}
              onChange={(e) => setTargetBranchId(e.target.value)}
              className="mt-1 block rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            >
              {branches
                .filter((b) => b.id !== activeItem.branchId)
                .map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code} · {b.name}
                  </option>
                ))}
            </select>
          </label>

          <label className="text-xs text-slate-700 dark:text-slate-300">
            Qty
            <input
              type="number"
              min={1}
              max={Math.max(1, activeItem.quantity)}
              value={transferQty}
              onChange={(e) => setTransferQty(Number(e.target.value))}
              className="mt-1 block w-20 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </label>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting || activeItem.quantity <= 0}
              className="rounded-md bg-violet-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-violet-500 disabled:opacity-50"
            >
              {submitting ? 'Moving...' : 'Confirm Transfer'}
            </button>
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              className="rounded-md border border-slate-300 px-3 py-1.5 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="py-2.5 pr-3 font-medium">SKU</th>
              <th className="py-2.5 pr-3 font-medium">Product</th>
              <th className="py-2.5 pr-3 font-medium">Branch</th>
              <th className="py-2.5 pr-3 font-medium">Qty / Reorder</th>
              <th className="py-2.5 pr-3 font-medium">Unit Price</th>
              <th className="py-2.5 pr-3 font-medium">Status</th>
              <th className="py-2.5 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {filteredItems.map((item) => (
              <tr
                key={item.id}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/30"
              >
                <td className="py-2.5 pr-3 font-mono text-slate-600 dark:text-slate-300">
                  {item.sku}
                </td>
                <td className="py-2.5 pr-3">
                  <div className="font-medium text-slate-900 dark:text-white">
                    {item.name}
                  </div>
                  <div className="text-[11px] text-slate-500">{item.category}</div>
                </td>
                <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                  {branchNameById[item.branchId] ?? item.branchId}
                </td>
                <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200">
                  {formatNumber(item.quantity)}{' '}
                  <span className="text-slate-400 dark:text-slate-500">
                    / {item.reorderPoint}
                  </span>
                </td>
                <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200">
                  {formatCurrency(item.unitPrice, currency)}
                </td>
                <td className="py-2.5 pr-3">
                  <span
                    className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ring-1 ${STATUS_STYLES[item.status]}`}
                  >
                    {item.status.replace('_', ' ')}
                  </span>
                </td>
                <td className="py-2.5 text-right">
                  <button
                    type="button"
                    disabled={item.quantity <= 0}
                    onClick={() => openTransfer(item)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-[11px] text-slate-700 transition-colors hover:border-violet-500 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                  >
                    <ArrowRightLeft className="h-3 w-3" />
                    Transfer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}