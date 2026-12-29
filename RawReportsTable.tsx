import { Clock, Trash2 } from 'lucide-react';
import type { Report } from '../types/echo';
import { formatRelativeTime } from '../utils/format';
import { CATEGORY_META } from './categoryMeta';

interface RawReportsTableProps {
  reports: Report[];
  onDeleteReport: (reportId: string) => void;
}

export function RawReportsTable({
  reports,
  onDeleteReport,
}: RawReportsTableProps) {
  const sorted = [...reports].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">
            Anonymized Raw Report Feed
          </h3>
          <p className="text-xs text-slate-500">
            Inspect every individual submission and its matched clustering
            keywords.
          </p>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-700">
          {sorted.length}
        </span>
      </div>

      <ul className="divide-y divide-slate-100">
        {sorted.map((report) => {
          const meta = CATEGORY_META[report.category];
          const Icon = meta.icon;
          return (
            <li
              key={report.id}
              className="flex items-start justify-between gap-3 px-4 py-3 transition hover:bg-slate-50/70"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-semibold text-white">
                    {report.block}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${meta.chipClass}`}
                  >
                    <Icon className="h-3 w-3" />
                    {report.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                    <Clock className="h-3 w-3" />
                    {formatRelativeTime(report.createdAt)}
                  </span>
                  {report.isSample && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                      Sample
                    </span>
                  )}
                </div>

                <p className="mt-1.5 break-words text-xs leading-relaxed text-slate-800 sm:text-[13px]">
                  {report.description}
                </p>

                {report.matchedKeywords.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-1">
                    {report.matchedKeywords.map((kw) => (
                      <span
                        key={kw}
                        className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10.5px] text-slate-600"
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDeleteReport(report.id)}
                title="Remove this report"
                aria-label={`Remove report from ${report.block}`}
                className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
