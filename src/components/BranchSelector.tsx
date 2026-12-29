import { Building2 } from 'lucide-react';
import type { Branch, CurrencyCode } from '../types/operations.types';
import { formatCurrency } from '../utils/formatters';

interface BranchSelectorProps {
  branches: Branch[];
  selectedBranchId: string | 'ALL';
  currency?: CurrencyCode;
  onSelect: (branchId: string | 'ALL') => void;
}

export function BranchSelector({
  branches,
  selectedBranchId,
  currency = 'EGP',
  onSelect,
}: BranchSelectorProps) {
  return (
    <section className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        onClick={() => onSelect('ALL')}
        className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors ${
          selectedBranchId === 'ALL'
            ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-white'
            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-700'
        }`}
      >
        <Building2 className="h-4 w-4 text-violet-600 dark:text-violet-400" />
        All Branches
      </button>

      {branches.map((branch) => {
        const isActive = selectedBranchId === branch.id;
        const attainment = Math.min(
          100,
          Math.round(
            (branch.currentRevenue / Math.max(1, branch.targetRevenue)) * 100
          )
        );

        return (
          <button
            key={branch.id}
            type="button"
            onClick={() => onSelect(branch.id)}
            className={`flex items-center gap-3 rounded-lg border px-3.5 py-2 text-left text-sm transition-colors ${
              isActive
                ? 'border-violet-500 bg-violet-600/15 text-violet-700 dark:bg-violet-600/20 dark:text-white'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center gap-2">
                <span className="font-medium">{branch.name}</span>
                <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                  {branch.code}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {formatCurrency(branch.currentRevenue, currency)} · {attainment}%
                target
              </p>
            </div>
          </button>
        );
      })}
    </section>
  );
}