import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  ClipboardList,
  Flame,
  Sparkles,
} from 'lucide-react';
import { BLOCK_SHORT_LABELS, type Hotspot } from '../types/echo';

interface KpiBarProps {
  totalReports: number;
  activeReports: number;
  resolvedReports: number;
  possibleHotspots: number;
  criticalHotspots: number;
  topHotspot: Hotspot | null;
  onViewInsight: (cluster: Hotspot) => void;
}

export function KpiBar({
  totalReports,
  activeReports,
  resolvedReports,
  possibleHotspots,
  criticalHotspots,
  topHotspot,
  onViewInsight,
}: KpiBarProps) {
  const resolutionRate =
    totalReports > 0 ? Math.round((resolvedReports / totalReports) * 100) : 0;

  return (
    <section
      aria-label="Key campus metrics"
      className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-12"
    >
      {/* Total Reports */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-4 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Total Reports
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
            <ClipboardList className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-white">
          {totalReports}
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          {activeReports} active · {resolvedReports} resolved
        </p>
      </div>

      {/* Possible Hotspots */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-4 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Active Hotspots
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-orange-500/15 text-orange-400">
            <Flame className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-white">
          {possibleHotspots}
        </div>
        <p className="mt-1 text-[11px] text-slate-500">
          2+ reports or safety flag
        </p>
      </div>

      {/* Critical Escalations */}
      <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.06] p-4 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-rose-200/80">
            Critical Alerts
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-rose-500/20 text-rose-400">
            <AlertTriangle className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2.5 text-2xl font-bold tabular-nums tracking-tight text-rose-200">
          {criticalHotspots}
        </div>
        <p className="mt-1 text-[11px] text-rose-300/70">
          3+ cluster or hazard rule
        </p>
      </div>

      {/* Resolution Rate */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-4 shadow-sm xl:col-span-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-slate-400">
            Resolved Rate
          </span>
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
          </div>
        </div>
        <div className="mt-2.5 flex items-baseline gap-1.5">
          <span className="text-2xl font-bold tabular-nums tracking-tight text-white">
            {resolutionRate}%
          </span>
          <span className="text-[11px] text-slate-500">
            ({resolvedReports}/{totalReports})
          </span>
        </div>
        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-emerald-400 transition-all duration-500"
            style={{ width: `${resolutionRate}%` }}
          />
        </div>
      </div>

      {/* ECHO Insights Callout */}
      <div className="relative overflow-hidden rounded-2xl border border-sky-500/30 bg-gradient-to-br from-sky-950/60 via-slate-900/90 to-indigo-950/50 p-4 shadow-[0_0_25px_rgba(56,189,248,0.08)] sm:col-span-2 xl:col-span-4">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            ECHO Top Insight
          </span>
          {topHotspot && (
            <button
              type="button"
              onClick={() => onViewInsight(topHotspot)}
              className="inline-flex items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 text-[11px] font-semibold text-sky-200 transition hover:bg-sky-500/25"
            >
              <span>Inspect</span>
              <ArrowUpRight className="h-3 w-3" />
            </button>
          )}
        </div>

        {topHotspot ? (
          <div className="mt-2">
            <p className="truncate text-sm font-semibold text-white">
              {topHotspot.category} @ {BLOCK_SHORT_LABELS[topHotspot.block]}
              <span className="ml-2 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold uppercase text-rose-300">
                {topHotspot.priority}
              </span>
            </p>
            <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-300/90">
              {topHotspot.summary}
            </p>
          </div>
        ) : (
          <div className="mt-2">
            <p className="text-sm font-semibold text-slate-200">
              No active campus alerts
            </p>
            <p className="mt-1 text-[11px] text-slate-400">
              Load demo reports or log a new issue to trigger deterministic hotspot clustering.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
