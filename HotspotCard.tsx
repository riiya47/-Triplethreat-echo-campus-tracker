import { useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquareText,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  STATUSES,
  type Hotspot,
  type Status,
  type SummaryResult,
} from '../types/echo';
import { isGeminiConfigured, summarizeHotspot } from '../utils/clustering';
import { formatRelativeTime } from '../utils/format';
import {
  CATEGORY_META,
  PRIORITY_STYLES,
  STATUS_SELECT_STYLES,
} from './categoryMeta';

interface HotspotCardProps {
  hotspot: Hotspot;
  isHighlighted: boolean;
  onStatusChange: (hotspotId: string, label: string, status: Status) => void;
  onDeleteReport: (reportId: string) => void;
  onOpenDrawer: (hotspot: Hotspot) => void;
}

export function HotspotCard({
  hotspot,
  isHighlighted,
  onStatusChange,
  onDeleteReport,
  onOpenDrawer,
}: HotspotCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [aiResult, setAiResult] = useState<SummaryResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const aiAvailable = isGeminiConfigured();
  const categoryMeta = CATEGORY_META[hotspot.category];
  const CategoryIcon = categoryMeta.icon;
  const priorityStyle = PRIORITY_STYLES[hotspot.priority];
  const isResolved = hotspot.status === 'Resolved';

  useEffect(() => {
    setAiResult(null);
  }, [hotspot.reportCount, hotspot.latestAt]);

  const activeSummaryText = aiResult ? aiResult.text : hotspot.summary;
  const panelId = `card-${hotspot.id.replace(/[^a-zA-Z0-9_-]/g, '-')}-panel`;

  const handleGenerateAiSummary = async () => {
    if (loadingAi) return;
    setLoadingAi(true);
    try {
      const result = await summarizeHotspot(hotspot, { useAI: true });
      setAiResult(result);
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <article
      id={`hotspot-card-${hotspot.id.replace(/[^a-zA-Z0-9_-]/g, '-')}`}
      className={`overflow-hidden rounded-2xl border border-slate-800/90 border-l-4 bg-slate-900/90 shadow-md transition-all ${
        isResolved ? 'border-l-emerald-500' : priorityStyle.borderAccentClass
      } ${isHighlighted ? 'animate-pulse-ring ring-1 ring-sky-400/60' : ''}`}
    >
      <div className="p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${categoryMeta.iconBgClass}`}
              aria-hidden="true"
            >
              <CategoryIcon className={`h-5 w-5 ${categoryMeta.iconColorClass}`} />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                    isResolved
                      ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-inset ring-emerald-400/30'
                      : priorityStyle.badgeClass
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isResolved ? 'bg-emerald-400' : priorityStyle.dotClass
                    }`}
                  />
                  {isResolved ? 'Resolved' : priorityStyle.label}
                </span>

                <span
                  className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10.5px] font-semibold tabular-nums transition ${priorityStyle.countBgClass} ${
                    isHighlighted ? 'animate-count-pop' : ''
                  }`}
                >
                  {hotspot.reportCount}{' '}
                  {hotspot.reportCount === 1 ? 'report' : 'reports'}
                </span>

                {hotspot.safetyEscalated && !isResolved && (
                  <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-semibold text-red-300 ring-1 ring-inset ring-red-400/30">
                    Safety Escalation
                  </span>
                )}
              </div>

              <h3 className="mt-1.5 text-sm font-semibold leading-snug text-white sm:text-[15px]">
                {hotspot.category}{' '}
                <span className="font-normal text-slate-400">
                  — {hotspot.title}
                </span>
              </h3>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1 font-medium text-sky-300">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  {hotspot.shortBlocksLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                  {formatRelativeTime(hotspot.latestAt)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 items-center sm:flex-col sm:items-end">
            <label
              htmlFor={`${panelId}-status`}
              className="mr-2 text-[10.5px] font-semibold uppercase tracking-wide text-slate-500 sm:mb-1 sm:mr-0"
            >
              Status
            </label>
            <select
              id={`${panelId}-status`}
              value={hotspot.status}
              onChange={(e) =>
                onStatusChange(
                  hotspot.id,
                  `${hotspot.category} @ ${hotspot.shortBlocksLabel}`,
                  e.target.value as Status
                )
              }
              className={`min-h-[36px] min-w-[128px] rounded-lg border px-2.5 py-1 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${STATUS_SELECT_STYLES[hotspot.status]}`}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Rule explanation + Summary */}
        <div className="mt-3 rounded-xl border border-slate-800/90 bg-slate-950/60 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-sky-400">
              {aiResult?.source === 'ai'
                ? 'AI Triage Summary'
                : 'Why Flagged · Local Summary'}
            </span>
            {aiAvailable && (
              <button
                type="button"
                onClick={handleGenerateAiSummary}
                disabled={loadingAi}
                className="inline-flex items-center gap-1 rounded-md border border-violet-400/35 bg-violet-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:cursor-wait disabled:opacity-60"
              >
                {loadingAi ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Summarizing...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3 w-3" />
                    AI Summary
                  </>
                )}
              </button>
            )}
          </div>
          <p className="mt-1 text-xs font-medium text-slate-200">
            {hotspot.explanation}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-slate-400">
            {activeSummaryText}
          </p>
          {aiResult?.fallbackUsed && aiResult.error && (
            <p className="mt-1.5 text-[11px] text-amber-300">
              {aiResult.error}
            </p>
          )}
        </div>

        {/* Footer row */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/70 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setExpanded((prev) => !prev)}
              className="inline-flex min-h-[32px] items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <MessageSquareText className="h-3.5 w-3.5 text-slate-400" />
              <span>
                {expanded ? 'Hide' : 'View'} {hotspot.reportCount} anonymized
              </span>
              {expanded ? (
                <ChevronUp className="h-3.5 w-3.5 text-slate-500" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenDrawer(hotspot)}
              className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1 text-[11px] font-semibold text-sky-300 transition hover:border-sky-400/50 hover:bg-sky-500/10"
            >
              <ExternalLink className="h-3 w-3" />
              <span>Drawer</span>
            </button>
          </div>

          {hotspot.matchedKeywords.length > 0 && (
            <div className="flex flex-wrap items-center gap-1">
              {hotspot.matchedKeywords.slice(0, 4).map((kw) => (
                <span
                  key={kw}
                  className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300"
                >
                  #{kw}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {expanded && (
        <div
          id={panelId}
          className="border-t border-slate-800/80 bg-slate-950/60 px-4 py-3 sm:px-5"
        >
          <ul className="echo-scroll max-h-72 space-y-2 overflow-y-auto pr-1">
            {hotspot.reports.map((report, index) => (
              <li
                key={report.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900/90 p-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[10.5px]">
                    <span className="rounded bg-slate-800 px-1.5 py-0.5 font-semibold text-slate-200">
                      Anonymous #{hotspot.reportCount - index}
                    </span>
                    <span className="text-slate-400">
                      {formatRelativeTime(report.createdAt)}
                    </span>
                    <span className="rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                      {report.matchType}
                    </span>
                    {report.isSample && (
                      <span className="rounded bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-slate-400">
                        Demo
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-100">
                    {report.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onDeleteReport(report.id)}
                  title="Remove this report"
                  aria-label={`Remove report from ${report.block}`}
                  className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-red-500/15 hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}
