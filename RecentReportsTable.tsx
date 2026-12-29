import { Clock, ExternalLink, Trash2 } from 'lucide-react';
import { LOCATION_MAP } from '../config/dsatmLocations';
import type { HotspotStatusMap, Report, Status } from '../types/echo';
import { formatRelativeTime, makeHotspotKey } from '../utils/format';
import { CATEGORY_META, STATUS_BADGE_STYLES } from './categoryMeta';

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
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800/90 bg-slate-900/90 shadow-lg">
      <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 px-4 py-3 sm:px-5">
        <div>
          <h3 className="text-sm font-semibold text-white">Recent Reports</h3>
          <p className="text-[11px] text-slate-400">
            Anonymized campus feed · Click any row to open its location+category
            hotspot drawer.
          </p>
        </div>
        <span className="rounded-full bg-slate-800 px-2.5 py-0.5 text-[11px] font-semibold tabular-nums text-slate-200">
          {sorted.length}
        </span>
      </div>

      {/* Desktop Table */}
      <div className="echo-scroll hidden overflow-x-auto md:block">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-800/80 bg-slate-950/60 text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-2.5 sm:px-5">Issue</th>
              <th className="px-3 py-2.5">Location</th>
              <th className="px-3 py-2.5">Category</th>
              <th className="px-3 py-2.5">Status</th>
              <th className="px-3 py-2.5">Time</th>
              <th className="px-4 py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/70">
            {sorted.map((report) => {
              const meta = CATEGORY_META[report.category];
              const Icon = meta.icon;
              const clusterStatus: Status =
                statuses[makeHotspotKey(report.block, report.category)] ?? 'Open';
              const locLabel =
                LOCATION_MAP[report.block]?.shortLabel ?? report.block;

              return (
                <tr
                  key={report.id}
                  onClick={() => onInspectReportCluster(report)}
                  className="cursor-pointer transition hover:bg-slate-800/50"
                >
                  <td className="max-w-[290px] px-4 py-3 sm:px-5">
                    <p className="truncate font-medium text-slate-100">
                      {report.description}
                    </p>
                    <p className="mt-0.5 truncate text-[10.5px] text-slate-500">
                      {report.matchType === 'phrase'
                        ? 'Phrase match'
                        : report.matchType === 'keyword'
                          ? 'Keyword match'
                          : 'Fallback → Other'}
                      {report.matchedKeywords.length > 0 && (
                        <span className="ml-1 font-mono text-slate-400">
                          [{report.matchedKeywords.slice(0, 2).join(', ')}]
                        </span>
                      )}
                    </p>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-slate-300">
                    {locLabel}
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset ${meta.chipClass}`}
                    >
                      <Icon className="h-3 w-3" />
                      {report.category}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset ${STATUS_BADGE_STYLES[clusterStatus]}`}
                    >
                      {clusterStatus}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3 text-[11px] tabular-nums text-slate-400">
                    {formatRelativeTime(report.createdAt)}
                  </td>
                  <td
                    className="whitespace-nowrap px-4 py-3 text-right"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onInspectReportCluster(report)}
                        title="Inspect cluster"
                        aria-label={`Inspect cluster for ${report.block} ${report.category}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition hover:bg-sky-500/15 hover:text-sky-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteReport(report.id)}
                        title="Remove report"
                        aria-label={`Remove report from ${report.block}`}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition hover:bg-red-500/15 hover:text-red-400"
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

      {/* Mobile Card List (zero horizontal overflow at 375px) */}
      <ul className="divide-y divide-slate-800/80 md:hidden">
        {sorted.map((report) => {
          const meta = CATEGORY_META[report.category];
          const Icon = meta.icon;
          const clusterStatus: Status =
            statuses[makeHotspotKey(report.block, report.category)] ?? 'Open';
          const locLabel =
            LOCATION_MAP[report.block]?.shortLabel ?? report.block;

          return (
            <li
              key={report.id}
              onClick={() => onInspectReportCluster(report)}
              className="space-y-2 px-4 py-3 transition hover:bg-slate-800/40"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10.5px] font-semibold text-slate-200">
                    {locLabel}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset ${meta.chipClass}`}
                  >
                    <Icon className="h-3 w-3" />
                    {report.category}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${STATUS_BADGE_STYLES[clusterStatus]}`}
                >
                  {clusterStatus}
                </span>
              </div>

              <p className="break-words text-xs leading-relaxed text-slate-100">
                {report.description}
              </p>

              <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400">
                <span className="inline-flex items-center gap-1 tabular-nums">
                  <Clock className="h-3 w-3" />
                  {formatRelativeTime(report.createdAt)}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteReport(report.id);
                  }}
                  aria-label={`Remove report from ${report.block}`}
                  className="inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] text-slate-400 transition hover:bg-red-500/15 hover:text-red-300"
                >
                  <Trash2 className="h-3 w-3" />
                  <span>Remove</span>
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
