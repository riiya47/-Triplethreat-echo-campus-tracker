import { useState } from 'react';
import {
  Check,
  Database,
  Menu,
  RotateCcw,
  Sparkles,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { SAMPLE_REPORT_COUNT } from '../data/sampleReports';

interface HeaderProps {
  totalReports: number;
  allSamplesLoaded: boolean;
  aiEnabled: boolean;
  onOpenMobileMenu: () => void;
  onLoadSamples: () => void;
  onResetData: () => void;
}

export function Header({
  totalReports,
  allSamplesLoaded,
  aiEnabled,
  onOpenMobileMenu,
  onLoadSamples,
  onResetData,
}: HeaderProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const handleConfirmReset = () => {
    onResetData();
    setConfirmReset(false);
  };

  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070B16]/90 backdrop-blur supports-[backdrop-filter]:bg-[#070B16]/80">
      <div className="flex flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-7">
        {/* Title row */}
        <div className="flex min-w-0 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onOpenMobileMenu}
              aria-label="Open navigation menu"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-300 transition hover:border-slate-700 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="truncate text-base font-bold tracking-tight text-white sm:text-lg">
                  Welcome to ECHO
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-300 ring-1 ring-inset ring-emerald-400/30">
                  <WifiOff className="h-3 w-3 shrink-0" />
                  <span>Offline Demo</span>
                </span>
                {aiEnabled && (
                  <span className="hidden items-center gap-1 rounded-full bg-violet-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-violet-300 ring-1 ring-inset ring-violet-400/30 sm:inline-flex">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    <span>AI Ready</span>
                  </span>
                )}
              </div>
              <p className="truncate text-xs text-slate-400">
                Campus Intelligence · Illustrative Demo Data — Not Confirmed Infrastructure Faults
              </p>
            </div>
          </div>
        </div>

        {/* Right actions + team chip */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-3 py-1.5 text-xs font-medium text-slate-300 xl:inline-flex">
            <Users className="h-3.5 w-3.5 text-sky-400" />
            <span>DSATM Bengaluru</span>
          </span>

          <button
            type="button"
            onClick={onLoadSamples}
            className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3.5 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.2)] transition hover:bg-sky-400 active:scale-[0.99] sm:text-[13px]"
          >
            <Database className="h-3.5 w-3.5 shrink-0" />
            <span>
              {allSamplesLoaded
                ? `Samples Loaded (${SAMPLE_REPORT_COUNT})`
                : `Load ${SAMPLE_REPORT_COUNT} Sample Reports`}
            </span>
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              disabled={totalReports === 0}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 sm:text-[13px]"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span>Reset Demo</span>
            </button>
          ) : (
            <div
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-red-500/40 bg-red-500/15 px-2 py-1 text-xs"
              role="group"
              aria-label="Confirm reset demo"
            >
              <span className="px-1 font-medium text-red-200">
                Clear {totalReports}?
              </span>
              <button
                type="button"
                onClick={handleConfirmReset}
                className="inline-flex items-center gap-1 rounded-md bg-red-500 px-2 py-1 font-semibold text-white transition hover:bg-red-400"
              >
                <Check className="h-3 w-3" />
                Yes
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="inline-flex items-center justify-center rounded-md p-1 text-red-300 transition hover:bg-red-500/20"
                aria-label="Cancel reset"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
