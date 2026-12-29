import { ArrowUpRight, Trash2 } from 'lucide-react';
import {
  BLOCK_SHORT_LABELS,
  CATEGORY_META,
  STATUS_META,
  type HotspotStatusMap,
  type Report,
  type Status,
} from '../types/echo';
import { formatRelativeTime, makeHotspotKey } from '../utils/format';

interface RecentReportsTableProps {
  reports: Report[];
  statuses: HotspotStatusMap;
  onInspectReportCluster: (report: Report) => void;
  onDeleteReport: (reportId: string) => void;
}

export function RecentReportsTable({
  reports,
  statuses,
  onInspectReportCluster,
  onDeleteReport,
}: RecentReportsTableProps) {
  const sorted = [...reports].sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/65 shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-800/70 px-4 py-3 sm:px-5">
        <div>
          <h2 className="text-sm font-semibold text-white">Recent Reports</h2>
          <p className="text-[11px] text-slate-400">
            Showing {sorted.length}{' '}
            {sorted.length === 1 ? 'record' : 'records'} · Click any row to open its cluster drawer
          </p>
        </div>
      </div>

      <div className="echo-scroll overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800/70 bg-slate-950/50 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
              <th className="px-4 py-2.5 sm:px-5">Issue Description</th>
              <th className="px-3 py-2.5">Zone</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Logged</th>
              <th className="px-4 py-2.5 text-right sm:px-5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {sorted.map((report) => {
              const clusterKey = makeHotspotKey(report.block, report.category);
              const status: Status = statuses[clusterKey] ?? 'Open';
              const catMeta = CATEGORY_META[report.category];
              const statMeta = STATUS_META[status];

              return (
                <tr
                  key={report.id}
                  onClick={() => onInspectReportCluster(report)}
                  className="cursor-pointer transition hover:bg-slate-800/45"
                >
                  <td className="max-w-[290px] px-4 py-3 sm:px-5">
                    <p className="line-clamp-2 font-medium text-slate-100">
                      {report.description}
                    </p>
                    {report.matchedKeywords.length > 0 && (
                      <p className="mt-0.5 truncate text-[10px] text-slate-500">
                        Matched: {report.matchedKeywords.slice(0, 3).join(', ')}
                      </p>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-300">
                    {BLOCK_SHORT_LABELS[report.block]}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-semibold ${catMeta.bgClass} ${catMeta.textClass} ${catMeta.borderClass}`}
                    >
                      {report.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-medium ${statMeta.bgClass} ${statMeta.textClass} ${statMeta.borderClass}`}
                    >
                      {status}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-[11px] tabular-nums text-slate-400">
                    {formatRelativeTime(report.createdAt)}
                  </td>
                  <td
                    className="whitespace-nowrap px-4 py-3 text-right sm:px-5"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onInspectReportCluster(report)}
                        title="Inspect cluster"
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-500/15 hover:text-sky-300"
                      >
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        title="Delete report"
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
