import { PieChart } from 'lucide-react';
import {
  CATEGORIES,
  type Category,
  type CategoryFilter,
  type Report,
} from '../types/echo';
import { CATEGORY_META } from './categoryMeta';

interface CategoryDonutChartProps {
  reports: Report[];
  activeFilter: CategoryFilter;
  onSelectCategory: (filter: CategoryFilter) => void;
}

interface SliceData {
  category: Category;
  count: number;
  pct: number;
  color: string;
  dashArray: string;
  dashOffset: number;
}

export function CategoryDonutChart({
  reports,
  activeFilter,
  onSelectCategory,
}: CategoryDonutChartProps) {
  const total = reports.length;
  const radius = 64;
  const circumference = 2 * Math.PI * radius;

  const counts = new Map<Category, number>();
  for (const report of reports) {
    counts.set(report.category, (counts.get(report.category) ?? 0) + 1);
  }

  let cumulativeOffset = 0;
  const slices: SliceData[] = CATEGORIES.map((category) => {
    const count = counts.get(category) ?? 0;
    const fraction = total > 0 ? count / total : 0;
    const segmentLength = fraction * circumference;
    const slice: SliceData = {
      category,
      count,
      pct: total > 0 ? Math.round(fraction * 100) : 0,
      color: CATEGORY_META[category].hex,
      dashArray: `${segmentLength} ${circumference - segmentLength}`,
      dashOffset: -cumulativeOffset,
    };
    cumulativeOffset += segmentLength;
    return slice;
  })
    .filter((s) => s.count > 0)
    .sort((a, b) => b.count - a.count);

  // Recalculate SVG offsets in sorted order so segments stack cleanly largest-first
  let sortedOffset = 0;
  const orderedSlices = slices.map((slice) => {
    const fraction = total > 0 ? slice.count / total : 0;
    const segLen = fraction * circumference;
    const updated = {
      ...slice,
      dashArray: `${Math.max(0, segLen - (slices.length > 1 ? 1.5 : 0))} ${circumference}`,
      dashOffset: -sortedOffset,
    };
    sortedOffset += segLen;
    return updated;
  });

  const activeSlice =
    activeFilter !== 'All'
      ? orderedSlices.find((s) => s.category === activeFilter) ?? null
      : null;

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-800/90 bg-slate-900/90 p-4 shadow-lg sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <PieChart className="h-4 w-4 text-sky-400" />
          <h2 className="text-sm font-semibold text-white">Issue Categories</h2>
        </div>
        {activeFilter !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-[11px] font-medium text-sky-400 transition hover:text-sky-300"
          >
            Reset filter
          </button>
        )}
      </div>
      <p className="mt-0.5 text-[11px] text-slate-400">
        Click any category to filter the reports table &amp; clusters.
      </p>

      {total === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <div className="flex h-28 w-28 items-center justify-center rounded-full border-[12px] border-slate-800 text-xs font-medium text-slate-500">
            0 Reports
          </div>
          <p className="mt-3 text-xs text-slate-500">
            Category breakdown appears once reports are logged.
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-1 flex-col items-center gap-5">
          {/* Donut SVG */}
          <div className="relative h-44 w-44 shrink-0">
            <svg
              viewBox="0 0 160 160"
              className="h-full w-full -rotate-90"
              role="img"
              aria-label="Issue categories donut chart"
            >
              <circle
                cx="80"
                cy="80"
                r={radius}
                fill="none"
                stroke="#1E293B"
                strokeWidth="16"
              />
              {orderedSlices.map((slice) => {
                const isSelected = activeFilter === slice.category;
                const isDimmed = activeFilter !== 'All' && !isSelected;
                return (
                  <circle
                    key={slice.category}
                    cx="80"
                    cy="80"
                    r={radius}
                    fill="none"
                    stroke={slice.color}
                    strokeWidth={isSelected ? '20' : '16'}
                    strokeDasharray={slice.dashArray}
                    strokeDashoffset={slice.dashOffset}
                    strokeOpacity={isDimmed ? 0.3 : 1}
                    style={{
                      cursor: 'pointer',
                      transition: 'stroke-width 180ms ease, stroke-opacity 180ms ease',
                    }}
                    onClick={() =>
                      onSelectCategory(isSelected ? 'All' : slice.category)
                    }
                  >
                    <title>
                      {slice.category}: {slice.count} ({slice.pct}%)
                    </title>
                  </circle>
                );
              })}
            </svg>

            {/* Center readout */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <p className="text-2xl font-bold tracking-tight tabular-nums text-white">
                {activeSlice ? activeSlice.count : total}
              </p>
              <p className="max-w-[92px] truncate text-[10.5px] font-medium text-slate-400">
                {activeSlice ? activeSlice.category : 'Total Reports'}
              </p>
              {activeSlice && (
                <p className="text-[10.5px] font-semibold tabular-nums text-sky-300">
                  {activeSlice.pct}%
                </p>
              )}
            </div>
          </div>

          {/* Interactive legend */}
          <ul className="w-full space-y-1.5">
            {orderedSlices.map((slice) => {
              const isSelected = activeFilter === slice.category;
              return (
                <li key={slice.category}>
                  <button
                    type="button"
                    onClick={() =>
                      onSelectCategory(isSelected ? 'All' : slice.category)
                    }
                    className={`flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs transition ${
                      isSelected
                        ? 'bg-sky-500/15 text-white ring-1 ring-inset ring-sky-400/35'
                        : 'text-slate-300 hover:bg-slate-800/70'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        className="h-2.5 w-2.5 shrink-0 rounded-full"
                        style={{ backgroundColor: slice.color }}
                      />
                      <span className="truncate font-medium">
                        {slice.category}
                      </span>
                    </span>
                    <span className="flex shrink-0 items-center gap-2 tabular-nums">
                      <span className="text-[11px] text-slate-400">
                        {slice.pct}%
                      </span>
                      <span className="min-w-[20px] rounded bg-slate-800 px-1.5 py-0.5 text-center text-[10.5px] font-semibold text-slate-200">
                        {slice.count}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
