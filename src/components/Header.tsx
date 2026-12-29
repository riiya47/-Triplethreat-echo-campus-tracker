import { Database, Menu, RotateCcw, Sparkles } from 'lucide-react';
import { EchoRadarLogo } from './Sidebar';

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
  return (
    <header className="sticky top-0 z-20 border-b border-slate-800/80 bg-[#070B16]/85 backdrop-blur-xl">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-7">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/80 text-slate-300 transition hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="lg:hidden">
            <EchoRadarLogo size={34} />
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-bold tracking-tight text-white sm:text-base">
                <span className="tracking-[0.14em] text-cyan-300 lg:hidden">ECHO · </span>
                DSATM Live Campus Map
              </h1>
              <span className="hidden items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300 sm:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live
              </span>
            </div>
            <p className="text-[10px] font-medium uppercase tracking-[0.09em] text-slate-400 sm:text-[10.5px]">
              Campus Issue Clustering &amp; Hotspot Tracker | DSATM
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`hidden items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-medium md:inline-flex ${
              aiEnabled
                ? 'border-violet-500/30 bg-violet-500/10 text-violet-300'
                : 'border-slate-800 bg-slate-900/70 text-slate-400'
            }`}
            title={
              aiEnabled
                ? 'Optional Gemini AI summaries enabled via VITE_GEMINI_API_KEY'
                : 'Running deterministic local summaries (no API key required)'
            }
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>{aiEnabled ? 'Gemini AI Ready' : 'Local Summary Mode'}</span>
          </span>

          <button
            type="button"
            onClick={onLoadSamples}
            className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              allSamplesLoaded
                ? 'border-slate-700/80 bg-slate-900/60 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                : 'border-cyan-400/40 bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 hover:text-cyan-200'
            }`}
          >
            <Database className="h-3.5 w-3.5" />
            <span>{allSamplesLoaded ? 'Samples Loaded' : 'Load Demo Data'}</span>
          </button>

          {totalReports > 0 && (
            <button
              type="button"
              onClick={onResetData}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset Demo</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
