import {
  AlertTriangle,
  ArrowUpRight,
  Clock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  BLOCK_SHORT_LABELS,
  CATEGORY_META,
  PRIORITY_META,
  STATUS_META,
  type Hotspot,
} from '../types/echo';
import { formatRelativeTime } from '../utils/format';

interface IntelligenceRailProps {
  topHotspot: Hotspot | null;
  otherAlerts: Hotspot[];
  selectedClusterId: string | null;
  onViewCluster: (cluster: Hotspot) => void;
}

export function IntelligenceRail({
  topHotspot,
  otherAlerts,
  selectedClusterId,
  onViewCluster,
}: IntelligenceRailProps) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/65 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800/70 px-4 py-3.5 sm:px-5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
            <ShieldAlert className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">
              Priority Alert Queue
            </h2>
            <p className="text-[11px] text-slate-400">
              Ranked by status, severity &amp; volume
            </p>
          </div>
        </div>
        <span className="rounded-full border border-slate-700 bg-slate-950/70 px-2 py-0.5 text-[10px] font-semibold tabular-nums text-slate-300">
          {(topHotspot ? 1 : 0) + otherAlerts.length}
        </span>
      </div>

      <div className="echo-scroll flex-1 space-y-3 overflow-y-auto p-4 sm:max-h-[465px]">
        {!topHotspot ? (
          <div className="flex h-full min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-slate-950/40 px-4 py-8 text-center">
            <Sparkles className="h-6 w-6 text-sky-400/70" />
            <p className="mt-3 text-xs font-semibold text-slate-200">
              All quiet across campus
            </p>
            <p className="mt-1 max-w-[220px] text-[11px] text-slate-500">
              Clustered hotspots and safety escalations will appear here as soon as reports arrive.
            </p>
          </div>
        ) : (
          <>
            {/* Featured Top Hotspot */}
            <button
              type="button"
              onClick={() => onViewCluster(topHotspot)}
              className={`w-full rounded-xl border p-3.5 text-left transition hover:border-rose-400/60 ${
                selectedClusterId === topHotspot.id
                  ? 'border-sky-400/70 bg-sky-500/10'
                  : 'border-rose-500/35 bg-gradient-to-br from-rose-500/12 via-slate-900/90 to-slate-900'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_META[topHotspot.priority].bgClass} ${PRIORITY_META[topHotspot.priority].textClass} ${PRIORITY_META[topHotspot.priority].borderClass}`}
                  >
                    {topHotspot.priority}
                  </span>
                  <span
                    className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${CATEGORY_META[topHotspot.category].bgClass} ${CATEGORY_META[topHotspot.category].textClass} ${CATEGORY_META[topHotspot.category].borderClass}`}
                  >
                    {topHotspot.category}
                  </span>
                  {topHotspot.safetyEscalated && (
                    <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                      <AlertTriangle className="h-2.5 w-2.5" />
                      Safety Flag
                    </span>
                  )}
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400" />
              </div>

              <h3 className="mt-2.5 text-sm font-semibold text-white">
                {topHotspot.block}
              </h3>
              <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-300/90">
                {topHotspot.summary}
              </p>

              <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span className="font-semibold tabular-nums text-slate-200">
                  {topHotspot.reportCount}{' '}
                  {topHotspot.reportCount === 1 ? 'report' : 'reports'}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {formatRelativeTime(topHotspot.lastUpdated)}
                </span>
              </div>
            </button>

            {/* Remaining Clusters */}
            {otherAlerts.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Other Active &amp; Monitored Clusters
                </p>
                {otherAlerts.map((cluster) => (
                  <button
                    key={cluster.id}
                    type="button"
                    onClick={() => onViewCluster(cluster)}
                    className={`w-full rounded-xl border px-3 py-2.5 text-left transition hover:border-slate-600 hover:bg-slate-800/70 ${
                      selectedClusterId === cluster.id
                        ? 'border-sky-400/60 bg-sky-500/10'
                        : 'border-slate-800/90 bg-slate-950/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-slate-100">
                        {cluster.category} · {BLOCK_SHORT_LABELS[cluster.block]}
                      </span>
                      <span
                        className={`shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${PRIORITY_META[cluster.priority].bgClass} ${PRIORITY_META[cluster.priority].textClass} ${PRIORITY_META[cluster.priority].borderClass}`}
                      >
                        {cluster.priority}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <div className="flex items-center gap-2">
                        <span className="tabular-nums text-slate-300">
                          {cluster.reportCount}{' '}
                          {cluster.reportCount === 1 ? 'report' : 'reports'}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[9px] font-medium ${STATUS_META[cluster.status].bgClass} ${STATUS_META[cluster.status].textClass} ${STATUS_META[cluster.status].borderClass}`}
                        >
                          {cluster.status}
                        </span>
                      </div>
                      <span>{formatRelativeTime(cluster.lastUpdated)}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
