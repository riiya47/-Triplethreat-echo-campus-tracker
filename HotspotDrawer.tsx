import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
  X,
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

interface HotspotDrawerProps {
  hotspot: Hotspot | null;
  onClose: () => void;
  onStatusChange: (hotspotId: string, label: string, status: Status) => void;
  onDeleteReport: (reportId: string) => void;
}

export function HotspotDrawer({
  hotspot,
  onClose,
  onStatusChange,
  onDeleteReport,
}: HotspotDrawerProps) {
  const [aiResult, setAiResult] = useState<SummaryResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const aiAvailable = isGeminiConfigured();

  useEffect(() => {
    setAiResult(null);
  }, [hotspot?.id, hotspot?.reportCount]);

  // Close drawer on Escape key
  useEffect(() => {
    if (!hotspot) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hotspot, onClose]);

  if (!hotspot) return null;

  const meta = CATEGORY_META[hotspot.category];
  const CategoryIcon = meta.icon;
  const priorityStyle = PRIORITY_STYLES[hotspot.priority];
  const isResolved = hotspot.status === 'Resolved';
  const activeSummary = aiResult ? aiResult.text : hotspot.summary;

  const handleGenerateAi = async () => {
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
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${hotspot.category} at ${hotspot.shortBlocksLabel} details`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Slide-over panel */}
      <div className="animate-slide-in-right relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-800 bg-[#0B1120] shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800/90 px-5 py-4">
          <div className="flex min-w-0 items-start gap-3">
            <div
              className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${meta.iconBgClass}`}
            >
              <CategoryIcon className={`h-5 w-5 ${meta.iconColorClass}`} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${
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
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10.5px] font-semibold tabular-nums text-slate-200">
                  {hotspot.reportCount}{' '}
                  {hotspot.reportCount === 1 ? 'report' : 'reports'}
                </span>
              </div>
              <h2 className="mt-1.5 text-base font-bold text-white">
                {hotspot.category}
              </h2>
              <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-sky-400" />
                <span>{hotspot.shortBlocksLabel}</span>
                <span>·</span>
                <Clock className="h-3 w-3 shrink-0" />
                <span>{formatRelativeTime(hotspot.latestAt)}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close hotspot details"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900 text-slate-400 transition hover:border-slate-700 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="echo-scroll flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Status control */}
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/90 p-3.5">
            <label
              htmlFor="drawer-status-select"
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Cluster Status (updates KPIs &amp; map pin live)
            </label>
            <select
              id="drawer-status-select"
              value={hotspot.status}
              onChange={(e) =>
                onStatusChange(
                  hotspot.id,
                  `${hotspot.category} @ ${hotspot.shortBlocksLabel}`,
                  e.target.value as Status
                )
              }
              className={`mt-2 min-h-[40px] w-full rounded-lg border px-3 py-2 text-xs font-semibold transition focus:outline-none focus:ring-2 focus:ring-sky-500/30 ${STATUS_SELECT_STYLES[hotspot.status]}`}
            >
              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Why ECHO flagged this */}
          <div className="rounded-xl border border-sky-500/25 bg-sky-500/10 p-3.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-sky-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              Why ECHO Flagged This
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200">
              {hotspot.explanation}
            </p>
            {hotspot.matchedKeywords.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {hotspot.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-sky-400/25 bg-slate-950/70 px-2 py-0.5 font-mono text-[10.5px] text-sky-200"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Local / Optional AI Triage Summary */}
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/90 p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {aiResult?.source === 'ai'
                  ? 'AI Triage Summary'
                  : 'Local Triage Summary'}
              </span>
              {aiAvailable && (
                <button
                  type="button"
                  onClick={handleGenerateAi}
                  disabled={loadingAi}
                  className="inline-flex items-center gap-1 rounded-md border border-violet-400/35 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:cursor-wait disabled:opacity-60"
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
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {activeSummary}
            </p>
            {aiResult?.fallbackUsed && aiResult.error && (
              <p className="mt-1.5 text-[11px] text-amber-300">
                {aiResult.error}
              </p>
            )}
          </div>

          {/* Anonymized raw descriptions */}
          <div>
            <h3 className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Anonymized Student Descriptions ({hotspot.reportCount})
            </h3>
            <ul className="space-y-2">
              {hotspot.reports.map((report, idx) => (
                <li
                  key={report.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/80 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-semibold text-slate-200">
                          Anonymous #{hotspot.reportCount - idx}
                        </span>
                        <span className="text-slate-400">
                          {formatRelativeTime(report.createdAt)}
                        </span>
                        <span className="rounded bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                          {report.matchType}
                        </span>
                      </div>
                      <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-100">
                        {report.description}
                      </p>
                      <p className="mt-1 text-[10.5px] text-slate-500">
                        {report.explanation}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(report.id)}
                      title="Remove this report"
                      aria-label={`Remove report from ${report.block}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-slate-500 transition hover:bg-red-500/15 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
