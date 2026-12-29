import { AlertTriangle, DollarSign, Receipt, TrendingUp } from 'lucide-react';
import type { CurrencyCode, OperationsSummary } from '../types/operations.types';
import { formatCurrency, formatNumber } from '../utils/formatters';

interface KpiCardsProps {
  summary: OperationsSummary;
  currency?: CurrencyCode;
}

export function KpiCards({ summary, currency = 'EGP' }: KpiCardsProps) {
  const alertsTotal = summary.lowStockCount + summary.criticalStockCount;

  const cards = [
    {
      label: 'Total Revenue',
      value: formatCurrency(summary.totalRevenue, currency),
      hint: 'Across selected scope',
      icon: DollarSign,
      accent:
        'text-violet-700 bg-violet-500/10 ring-violet-500/25 dark:text-violet-400 dark:bg-violet-500/15 dark:ring-violet-500/30',
    },
    {
      label: 'Transactions',
      value: formatNumber(summary.totalTransactions),
      hint: 'Completed invoices',
      icon: Receipt,
      accent:
        'text-sky-700 bg-sky-500/10 ring-sky-500/25 dark:text-sky-400 dark:bg-sky-500/15 dark:ring-sky-500/30',
    },
    {
      label: 'Avg. Order Value',
      value: formatCurrency(summary.averageOrderValue, currency),
      hint: 'Revenue per invoice',
      icon: TrendingUp,
      accent:
        'text-emerald-700 bg-emerald-500/10 ring-emerald-500/25 dark:text-emerald-400 dark:bg-emerald-500/15 dark:ring-emerald-500/30',
    },
    {
      label: 'Stock Alerts',
      value: formatNumber(alertsTotal),
      hint: `${summary.criticalStockCount} critical / out`,
      icon: AlertTriangle,
      accent:
        'text-amber-700 bg-amber-500/10 ring-amber-500/25 dark:text-amber-400 dark:bg-amber-500/15 dark:ring-amber-500/30',
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="rounded-xl border border-slate-200 bg-white p-4 transition-colors hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:hover:border-slate-700"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {card.label}
              </span>
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${card.accent}`}
              >
                <Icon className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
          </div>
        );
      })}
    </section>
  );
}