import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Search } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';
import type {
  Branch,
  CurrencyCode,
  SalePaymentMethod,
  SaleRecord,
} from '../types/operations.types';
import {
  convertFromEgp,
  exportToCsv,
  formatCurrency,
  formatTimestamp,
} from '../utils/formatters';

interface SalesLedgerSectionProps {
  sales: SaleRecord[];
  branches: Branch[];
  currency?: CurrencyCode;
}

const PAGE_SIZE = 25;

export function SalesLedgerSection({
  sales,
  branches,
  currency = 'EGP',
}: SalesLedgerSectionProps) {
  const [query, setQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | SalePaymentMethod>('ALL');
  const [page, setPage] = useState(1);

  const debouncedQuery = useDebounce(query, 250);

  const branchCodeById = useMemo(() => {
    const map: Record<string, string> = {};
    for (const b of branches) map[b.id] = b.code;
    return map;
  }, [branches]);

  const filteredSales = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    return sales.filter((sale) => {
      if (paymentFilter !== 'ALL' && sale.paymentMethod !== paymentFilter) {
        return false;
      }
      if (!q) return true;
      return (
        sale.invoiceNumber.toLowerCase().includes(q) ||
        sale.itemName.toLowerCase().includes(q) ||
        sale.itemSku.toLowerCase().includes(q)
      );
    });
  }, [sales, debouncedQuery, paymentFilter]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQuery, paymentFilter, sales]);

  const totalPages = Math.max(1, Math.ceil(filteredSales.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredSales.slice(start, start + PAGE_SIZE);
  }, [filteredSales, safePage]);

  function handleExportCsv() {
    exportToCsv(
      `branchops-sales-${paymentFilter.toLowerCase()}-${currency.toLowerCase()}.csv`,
      [
        'Invoice',
        'Branch',
        'SKU',
        'Item',
        'Quantity',
        'Payment',
        'CreatedAt',
        'Total',
        'Currency',
      ],
      filteredSales.map((sale) => {
        const converted = convertFromEgp(sale.totalAmount, currency);
        return [
          sale.invoiceNumber,
          branchCodeById[sale.branchId] ?? sale.branchId,
          sale.itemSku,
          sale.itemName,
          sale.quantity,
          sale.paymentMethod,
          sale.createdAt,
          currency === 'USD' ? Number(converted.toFixed(2)) : Math.round(converted),
          currency,
        ];
      })
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900 dark:text-white">
            Sales Ledger
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {filteredSales.length} matching invoices · Page {safePage} of {totalPages}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-2.5 h-4 w-4 text-slate-400 dark:text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Invoice or SKU..."
              className="w-52 rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={paymentFilter}
            onChange={(e) =>
              setPaymentFilter(e.target.value as 'ALL' | SalePaymentMethod)
            }
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-800 focus:border-violet-500 focus:outline-none dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200"
          >
            <option value="ALL">All Payments</option>
            <option value="cash">Cash</option>
            <option value="card">Card</option>
            <option value="instapay">InstaPay</option>
            <option value="transfer">Transfer</option>
          </select>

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

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
            <tr>
              <th className="py-2.5 pr-3 font-medium">Invoice</th>
              <th className="py-2.5 pr-3 font-medium">Branch</th>
              <th className="py-2.5 pr-3 font-medium">Item</th>
              <th className="py-2.5 pr-3 font-medium">Qty</th>
              <th className="py-2.5 pr-3 font-medium">Payment</th>
              <th className="py-2.5 pr-3 font-medium">Time</th>
              <th className="py-2.5 text-right font-medium">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
            {pageRows.map((sale) => (
              <tr
                key={sale.id}
                className="hover:bg-slate-50 dark:hover:bg-slate-800/30"
              >
                <td className="py-2.5 pr-3 font-mono text-violet-700 dark:text-violet-300">
                  {sale.invoiceNumber}
                </td>
                <td className="py-2.5 pr-3 text-slate-700 dark:text-slate-300">
                  {branchCodeById[sale.branchId] ?? sale.branchId}
                </td>
                <td className="py-2.5 pr-3">
                  <div className="text-slate-900 dark:text-white">
                    {sale.itemName}
                  </div>
                  <div className="text-[11px] text-slate-500">{sale.itemSku}</div>
                </td>
                <td className="py-2.5 pr-3 text-slate-800 dark:text-slate-200">
                  {sale.quantity}
                </td>
                <td className="py-2.5 pr-3 uppercase text-slate-700 dark:text-slate-300">
                  {sale.paymentMethod}
                </td>
                <td className="py-2.5 pr-3 text-slate-500 dark:text-slate-400">
                  {formatTimestamp(sale.createdAt)}
                </td>
                <td className="py-2.5 text-right font-medium text-slate-900 dark:text-white">
                  {formatCurrency(sale.totalAmount, currency)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Rows {(safePage - 1) * PAGE_SIZE + 1}–
          {Math.min(safePage * PAGE_SIZE, filteredSales.length)} of{' '}
          {filteredSales.length}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:border-slate-300 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-700"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-slate-700 hover:border-slate-300 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:border-slate-700"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}