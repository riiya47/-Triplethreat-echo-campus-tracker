import {
  AlertTriangle,
  ArrowRight,
  Bell,
  MapPin,
  Sparkles,
} from 'lucide-react';
import type { Hotspot } from '../types/echo';
import { CATEGORY_META, PRIORITY_STYLES } from './categoryMeta';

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
  const topStyle = topHotspot ? PRIORITY_STYLES[topHotspot.priority] : null;
  const TopIcon = topHotspot ? CATEGORY_META[topHotspot.category].icon : Sparkles;

  return (
    <div className="flex h-full flex-col gap-4">
      {/* ECHO Insights Spotlight */}
      <div className="rounded-2xl border border-sky-500/30 bg-gradient-to-b from-[#0F1E3A] to-[#0F172A] p-4 shadow-lg">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-sky-400" />
            <h2 className="text-sm font-semibold text-white">ECHO Insights</h2>
          </div>
          {topHotspot && topStyle && (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${topStyle.badgeClass}`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${topStyle.dotClass}`} />
              {topStyle.label}
            </span>
          )}
        </div>

        {topHotspot ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-start gap-2.5">
              <div
                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${CATEGORY_META[topHotspot.category].iconBgClass}`}
              >
                <TopIcon
                  className={`h-4 w-4 ${CATEGORY_META[topHotspot.category].iconColorClass}`}
                />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-white">
                  {topHotspot.category} Hotspot
                </p>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                  <MapPin className="h-3 w-3 shrink-0 text-sky-400" />
                  <span>{topHotspot.shortBlocksLabel}</span>
                  <span>·</span>
                  <span className="font-semibold tabular-nums text-sky-300">
                    {topHotspot.reportCount} reports
                  </span>
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800/90 bg-slate-950/70 p-2.5 text-[11.5px] leading-relaxed text-slate-300">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-400">
                Why ECHO Flagged This
              </p>
              <p className="mt-1">{topHotspot.explanation}</p>
            </div>

            <button
              type="button"
              onClick={() => onViewCluster(topHotspot)}
              className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 transition hover:bg-sky-400"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            No active hotspot flagged. Load sample data or submit a complaint to
            surface prioritized campus signals.
          </p>
        )}
      </div>

      {/* Other Alerts List */}
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/90 shadow-lg">
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-3">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">Other Alerts</h2>
          </div>
          <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-slate-300">
            {otherAlerts.length}
          </span>
        </div>

        {otherAlerts.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center">
            <AlertTriangle className="h-5 w-5 text-slate-600" />
            <p className="mt-2 text-xs text-slate-500">
              No additional active alerts in queue.
            </p>
          </div>
        ) : (
          <ul className="echo-scroll max-h-[340px] divide-y divide-slate-800/70 overflow-y-auto">
            {otherAlerts.map((alert) => {
              const style = PRIORITY_STYLES[alert.priority];
              const isSelected = selectedClusterId === alert.id;
              const isResolved = alert.status === 'Resolved';
              const Icon = CATEGORY_META[alert.category].icon;

              return (
                <li
                  key={alert.id}
                  className={`flex items-center justify-between gap-2.5 px-4 py-2.5 transition ${
                    isSelected
                      ? 'bg-sky-500/10 ring-1 ring-inset ring-sky-400/30'
                      : 'hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${CATEGORY_META[alert.category].iconBgClass}`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 ${CATEGORY_META[alert.category].iconColorClass}`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                            isResolved ? 'bg-emerald-400' : style.dotClass
                          }`}
                        />
                        <p className="truncate text-xs font-semibold text-slate-100">
                          {alert.category}
                        </p>
                        <span className="shrink-0 rounded bg-slate-800 px-1.5 py-px text-[10px] font-semibold tabular-nums text-slate-300">
                          {alert.reportCount}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-400">
                        {alert.shortBlocksLabel} ·{' '}
                        <span
                          className={
                            isResolved ? 'text-emerald-400' : 'text-slate-400'
                          }
                        >
                          {alert.status}
                        </span>
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onViewCluster(alert)}
                    className="inline-flex min-h-[30px] shrink-0 items-center gap-1 rounded-md border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-slate-200 transition hover:border-sky-400/50 hover:bg-sky-500/15 hover:text-sky-200"
                  >
                    View
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
