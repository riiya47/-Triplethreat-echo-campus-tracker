import {
  Activity,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Flame,
  Sparkles,
} from 'lucide-react';
import type { Hotspot } from '../types/echo';
import { PRIORITY_STYLES } from './categoryMeta';

interface KpiBarProps {
  totalReports: number;
  activeReports: number;
  resolvedReports: number;
  possibleHotspots: number;
  criticalHotspots: number;
  topHotspot: Hotspot | null;
  onViewInsight: (hotspot: Hotspot) => void;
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
  const cards = [
    {
      label: 'Total Reports',
      value: totalReports,
      subtitle: 'All logged records',
      icon: ClipboardList,
      iconWrap: 'bg-sky-500/15 text-sky-300 ring-sky-400/25',
      valueClass: 'text-white',
      borderClass: 'border-slate-800/90',
    },
    {
      label: 'Active Issues',
      value: activeReports,
      subtitle: 'Open / In Progress',
      icon: Activity,
      iconWrap:
        activeReports > 0
          ? 'bg-amber-500/15 text-amber-300 ring-amber-400/25'
          : 'bg-slate-800 text-slate-400 ring-slate-700',
      valueClass: activeReports > 0 ? 'text-amber-300' : 'text-slate-100',
      borderClass:
        activeReports > 0 ? 'border-amber-500/25' : 'border-slate-800/90',
    },
    {
      label: 'Resolved Reports',
      value: resolvedReports,
      subtitle: 'Cleared complaints',
      icon: CheckCircle2,
      iconWrap:
        resolvedReports > 0
          ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-400/25'
          : 'bg-slate-800 text-slate-400 ring-slate-700',
      valueClass: resolvedReports > 0 ? 'text-emerald-300' : 'text-slate-100',
      borderClass:
        resolvedReports > 0 ? 'border-emerald-500/25' : 'border-slate-800/90',
    },
    {
      label: 'Possible Hotspots',
      value: possibleHotspots,
      subtitle:
        criticalHotspots > 0
          ? `${criticalHotspots} critical active`
          : '2+ or safety rule',
      icon: Flame,
      iconWrap:
        criticalHotspots > 0
          ? 'bg-red-500/15 text-red-300 ring-red-400/30'
          : possibleHotspots > 0
            ? 'bg-amber-500/15 text-amber-300 ring-amber-400/25'
            : 'bg-slate-800 text-slate-400 ring-slate-700',
      valueClass:
        criticalHotspots > 0
          ? 'text-red-300'
          : possibleHotspots > 0
            ? 'text-amber-300'
            : 'text-slate-100',
      borderClass:
        criticalHotspots > 0 ? 'border-red-500/30' : 'border-slate-800/90',
    },
  ];

  const topStyle = topHotspot ? PRIORITY_STYLES[topHotspot.priority] : null;

  return (
    <section
      aria-label="Campus KPI summary and ECHO insights"
      className="grid grid-cols-2 gap-3 xl:grid-cols-[repeat(4,minmax(0,1fr))_minmax(0,1.65fr)] xl:gap-4"
    >
      {/* 4 KPI Cards */}
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`min-w-0 rounded-2xl border bg-slate-900/90 p-3.5 shadow-sm transition-colors sm:p-4 ${card.borderClass}`}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-[11px] font-medium leading-tight text-slate-400 sm:text-xs">
                  {card.label}
                </p>
                <p
                  className={`mt-1.5 text-2xl font-bold tracking-tight tabular-nums sm:text-[28px] ${card.valueClass}`}
                >
                  {card.value}
                </p>
              </div>
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset sm:h-9 sm:w-9 ${card.iconWrap}`}
                aria-hidden="true"
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-1.5 text-[11px] leading-tight text-slate-500">
              {card.subtitle}
            </p>
          </div>
        );
      })}

      {/* ECHO Insights Callout Card */}
      <div className="col-span-2 min-w-0 overflow-hidden rounded-2xl border border-sky-500/30 bg-gradient-to-br from-[#0F1B35] via-[#0F172A] to-[#111936] p-3.5 shadow-[0_0_24px_rgba(56,189,248,0.08)] sm:p-4 xl:col-span-1">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            ECHO Insights
          </span>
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
          <div className="mt-2 flex flex-col justify-between gap-2.5 sm:flex-row sm:items-end">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {topHotspot.category} at {topHotspot.shortBlocksLabel}
              </p>
              <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-slate-300">
                <span className="font-semibold tabular-nums text-sky-300">
                  {topHotspot.reportCount}{' '}
                  {topHotspot.reportCount === 1 ? 'report' : 'reports'}
                </span>{' '}
                — {topHotspot.explanation}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onViewInsight(topHotspot)}
              className="inline-flex min-h-[34px] shrink-0 items-center justify-center gap-1 rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-semibold text-sky-200 ring-1 ring-inset ring-sky-400/35 transition hover:bg-sky-500/30 hover:text-white"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            No active hotspots detected yet. Load the 20 sample DSATM reports or
            submit a complaint to activate live pattern intelligence.
          </p>
        )}
      </div>
    </section>
  );
}
