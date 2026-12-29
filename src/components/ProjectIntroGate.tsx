import { ArrowLeft, ArrowRight, Layers, ShieldCheck, Zap } from 'lucide-react';

export interface ProjectGateMeta {
  id: string;
  badge: string;
  title: string;
  subtitle: string;
  problem: string;
  solution: string;
  highlights: [string, string, string];
  ctaLabel?: string;
}

interface ProjectIntroGateProps {
  meta: ProjectGateMeta;
  onEnter: () => void;
}

export function ProjectIntroGate({ meta, onEnter }: ProjectIntroGateProps) {
  const icons = [Zap, Layers, ShieldCheck];

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] max-w-4xl items-center py-8">
      <section className="w-full rounded-2xl border border-slate-200 bg-white p-6 sm:p-10 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-700 dark:text-violet-300">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-500" />
          {meta.badge}
        </div>

        <h2 className="mt-5 text-2xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-white">
          {meta.title}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          {meta.subtitle}
        </p>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              The Problem
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
              {meta.problem}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/70">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Practical Solution
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-700 sm:text-sm dark:text-slate-300">
              {meta.solution}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {meta.highlights.map((item, idx) => {
            const Icon = icons[idx] ?? Zap;
            return (
              <div
                key={item}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 px-3.5 py-2.5 text-xs font-medium text-slate-700 dark:border-slate-800 dark:text-slate-200"
              >
                <Icon className="h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
                <span>{item}</span>
              </div>
            );
          })}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-6 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Live interactive build · Mock dataset ready
          </span>

          <button
            type="button"
            onClick={onEnter}
            className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-500"
          >
            <span>{meta.ctaLabel ?? 'Enter Live Demo'}</span>
            <ArrowRight className="h-4 w-4 rtl:hidden" />
            <ArrowLeft className="hidden h-4 w-4 rtl:inline" />
          </button>
        </div>
      </section>
    </div>
  );
}