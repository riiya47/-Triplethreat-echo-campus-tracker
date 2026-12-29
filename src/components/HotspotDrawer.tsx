import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Clock,
  Loader2,
  MapPin,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import {
  CATEGORY_META,
  PRIORITY_META,
  STATUS_OPTIONS,
  type Hotspot,
  type Status,
} from '../types/echo';
import { generateAiSummary } from '../utils/clustering';
import { formatDateTime, formatRelativeTime } from '../utils/format';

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
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState<string | null>(null);
  const [aiSourceNote, setAiSourceNote] = useState<string | null>(null);

  useEffect(() => {
    setAiSummary(null);
    setAiSourceNote(null);
  }, [hotspot?.id]);

  useEffect(() => {
    if (!hotspot) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hotspot, onClose]);

  if (!hotspot) return null;

  const catMeta = CATEGORY_META[hotspot.category];
  const prioMeta = PRIORITY_META[hotspot.priority];

  const handleRunAi = async () => {
    setAiLoading(true);
    try {
      const result = await generateAiSummary(hotspot);
      setAiSummary(result.summary);
      setAiSourceNote(
        result.source === 'gemini'
          ? 'Generated via Google Gemini'
          : result.note ?? 'Local summary fallback'
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-slate-950/70 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`Hotspot details for ${hotspot.label}`}
        className="relative flex h-full w-full max-w-lg animate-slide-in-right flex-col border-l border-slate-800 bg-[#0B1120] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-800/80 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded border px-1.5 py-0.5 text-[10px] font-bold uppercase ${prioMeta.bgClass} ${prioMeta.textClass} ${prioMeta.borderClass}`}
              >
                {hotspot.priority}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${catMeta.bgClass} ${catMeta.textClass} ${catMeta.borderClass}`}
              >
                {hotspot.category}
              </span>
              {hotspot.safetyEscalated && (
                <span className="inline-flex items-center gap-1 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200">
                  <AlertTriangle className="h-3 w-3" />
                  Safety Escalated
                </span>
              )}
            </div>
            <h2 className="mt-2 flex items-center gap-1.5 text-base font-semibold text-white">
              <MapPin className="h-4 w-4 shrink-0 text-sky-400" />
              <span className="truncate">{hotspot.block}</span>
            </h2>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {hotspot.reportCount}{' '}
              {hotspot.reportCount === 1 ? 'linked report' : 'linked reports'} ·
              Updated {formatRelativeTime(hotspot.lastUpdated)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close hotspot drawer"
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="echo-scroll flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Status switcher */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Triage Status
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {STATUS_OPTIONS.map((status) => {
                const isActive = hotspot.status === status;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() =>
                      onStatusChange(hotspot.id, hotspot.label, status)
                    }
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                      isActive
                        ? status === 'Resolved'
                          ? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-200'
                          : status === 'In Progress'
                          ? 'border-amber-500/50 bg-amber-500/20 text-amber-200'
                          : 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                        : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Summary & Optional Gemini AI Enhancement */}
          <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-sky-300">
                Cluster Intelligence
              </span>
              <button
                type="button"
                onClick={handleRunAi}
                disabled={aiLoading}
                className="inline-flex items-center gap-1.5 rounded-lg border border-violet-500/35 bg-violet-500/15 px-2.5 py-1 text-[11px] font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:opacity-60"
              >
                {aiLoading ? (
                  <Loader2 className="h-3 w-3 animate-spin" />
                ) : (
                  <Sparkles className="h-3 w-3" />
                )}
                <span>AI Summary</span>
              </button>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
              {aiSummary ?? hotspot.summary}
            </p>
            {aiSourceNote && (
              <p className="mt-1.5 text-[10px] text-violet-300/85">
                {aiSourceNote}
              </p>
            )}

            <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-800/80 bg-slate-950/60 p-3">
              <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                  Recommended Action
                </p>
                <p className="mt-0.5 text-xs text-slate-200">
                  {hotspot.recommendedAction}
                </p>
              </div>
            </div>
          </div>

          {/* Keywords */}
          {hotspot.matchedKeywords.length > 0 && (
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Deterministic Trigger Keywords
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {hotspot.matchedKeywords.map((kw) => (
                  <span
                    key={kw}
                    className="rounded-md border border-slate-700 bg-slate-900 px-2 py-0.5 text-[11px] text-slate-300"
                  >
                    #{kw}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Linked Reports Timeline */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              Linked Anonymous Reports ({hotspot.reports.length})
            </p>
            <div className="mt-2.5 space-y-2.5">
              {hotspot.reports.map((report) => (
                <div
                  key={report.id}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-3.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs leading-relaxed text-slate-100">
                      {report.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => onDeleteReport(report.id)}
                      title="Delete report"
                      className="shrink-0 rounded-md p-1 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {formatDateTime(report.createdAt)}
                    </span>
                    <span className="font-mono text-slate-600">{report.id}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
