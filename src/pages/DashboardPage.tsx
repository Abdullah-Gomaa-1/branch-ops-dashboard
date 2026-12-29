import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import {
  fetchOperationsBundle,
  type OperationsBundle,
} from '../api/operationsService';
import { BranchSelector } from '../components/BranchSelector';
import { InventorySection } from '../components/InventorySection';
import { KpiCards } from '../components/KpiCards';
import {
  ProjectIntroGate,
  type ProjectGateMeta,
} from '../components/ProjectIntroGate';
import { SalesLedgerSection } from '../components/SalesLedgerSection';
import type { CurrencyCode } from '../types/operations.types';

export const BRANCH_OPS_GATE_KEY = 'branchops_gate_dismissed';

const BRANCH_OPS_GATE: ProjectGateMeta = {
  id: 'branchops',
  badge: 'Project 02 · Operations Case Study',
  title: 'Multi-Branch Sales & Inventory Dashboard',
  subtitle:
    'Unified control tower for tracking branch revenue, inter-branch stock transfers, and high-volume sales ledgers without UI lag.',
  problem:
    'Disjointed branch sheets, late stockout detection, and sluggish tables when filtering thousands of invoices.',
  solution:
    'Scope-aware KPIs, inline stock transfer validation, debounced search with pagination, currency conversion, and CSV export.',
  highlights: [
    '4 Branches · 2,500 Invoices',
    'Live EGP / USD & CSV Export',
    'Strict TS + Lightweight CSS',
  ],
  ctaLabel: 'Open Dashboard',
};

interface DashboardPageProps {
  currency?: CurrencyCode;
  gateVisible?: boolean;
  onEnterGate?: () => void;
}

export function DashboardPage({
  currency = 'EGP',
  gateVisible = false,
  onEnterGate,
}: DashboardPageProps) {
  const [selectedBranchId, setSelectedBranchId] = useState<string | 'ALL'>('ALL');
  const [bundle, setBundle] = useState<OperationsBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    if (gateVisible) return;

    let cancelled = false;
    setLoading(true);
    setError(null);

    fetchOperationsBundle(selectedBranchId)
      .then((data) => {
        if (!cancelled) setBundle(data);
      })
      .catch((err: { message?: string }) => {
        if (!cancelled) {
          setError(err?.message ?? 'Failed to load operations data');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedBranchId, reloadTick, gateVisible]);

  if (gateVisible && onEnterGate) {
    return <ProjectIntroGate meta={BRANCH_OPS_GATE} onEnter={onEnterGate} />;
  }

  const triggerReload = () => setReloadTick((prev) => prev + 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            Operations Overview
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Live branch revenue, invoice volume, stock transfers, and sales ledger
          </p>
        </div>

        <button
          type="button"
          onClick={triggerReload}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-violet-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Sync Data
        </button>
      </div>

      {bundle && (
        <BranchSelector
          branches={bundle.branches}
          selectedBranchId={selectedBranchId}
          currency={currency}
          onSelect={setSelectedBranchId}
        />
      )}

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-50 p-4 text-sm text-rose-800 dark:border-rose-500/40 dark:bg-rose-950/30 dark:text-rose-200">
          {error}
        </div>
      )}

      {loading && !bundle ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-28 rounded-xl border border-slate-200 bg-slate-100/80 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      ) : (
        bundle && (
          <>
            <KpiCards summary={bundle.summary} currency={currency} />
            <InventorySection
              items={bundle.inventory}
              branches={bundle.branches}
              currency={currency}
              onTransferComplete={triggerReload}
            />
            <SalesLedgerSection
              sales={bundle.sales}
              branches={bundle.branches}
              currency={currency}
            />
          </>
        )
      )}
    </div>
  );
}