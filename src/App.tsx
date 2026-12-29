import { useEffect, useState } from 'react';
import { Building2, Moon, Sparkles, Sun } from 'lucide-react';
import { Route, Routes } from 'react-router-dom';
import { BRANCH_OPS_GATE_KEY, DashboardPage } from './pages/DashboardPage';
import type { CurrencyCode } from './types/operations.types';

function App() {
  const [currency, setCurrency] = useState<CurrencyCode>('EGP');
  const [showIntroGate, setShowIntroGate] = useState<boolean>(() => {
    return sessionStorage.getItem(BRANCH_OPS_GATE_KEY) !== 'true';
  });
  const [isDark, setIsDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('branchops_theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('branchops_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleEnterGate = () => {
    sessionStorage.setItem(BRANCH_OPS_GATE_KEY, 'true');
    setShowIntroGate(false);
  };

  const handleOpenGate = () => {
    sessionStorage.removeItem(BRANCH_OPS_GATE_KEY);
    setShowIntroGate(true);
  };

  return (
    <div
      className={
        isDark
          ? 'min-h-screen bg-slate-950 text-slate-100'
          : 'min-h-screen bg-slate-50 text-slate-900'
      }
    >
      <header
        className={`sticky top-0 z-30 border-b ${
          isDark
            ? 'border-slate-800/80 bg-slate-950/95'
            : 'border-slate-200 bg-white/95'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600/20 text-violet-400 ring-1 ring-violet-500/30">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight">
                BranchOps
              </h1>
              <p
                className={`text-xs ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                Multi-Branch Sales & Inventory Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!showIntroGate && (
              <button
                type="button"
                onClick={handleOpenGate}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  isDark
                    ? 'border-slate-800 bg-slate-900 text-slate-200 hover:border-violet-500'
                    : 'border-slate-300 bg-white text-slate-800 hover:border-violet-500'
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                Intro
              </button>
            )}

            <button
              type="button"
              onClick={() => setCurrency((c) => (c === 'EGP' ? 'USD' : 'EGP'))}
              className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200 hover:border-violet-500'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-violet-500'
              }`}
            >
              {currency}
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle theme"
              className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
                isDark
                  ? 'border-slate-800 bg-slate-900 text-slate-200 hover:border-violet-500'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-violet-500'
              }`}
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4 text-violet-600" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Routes>
          <Route
            path="/"
            element={
              <DashboardPage
                currency={currency}
                gateVisible={showIntroGate}
                onEnterGate={handleEnterGate}
              />
            }
          />
        </Routes>
      </main>
    </div>
  );
}

export default App;