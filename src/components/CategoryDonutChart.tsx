import { PieChart } from 'lucide-react';
import {
  CATEGORIES,
  CATEGORY_META,
  type Category,
  type CategoryFilter,
  type Report,
} from '../types/echo';

interface CategoryDonutChartProps {
  reports: Report[];
  activeFilter: CategoryFilter;
  onSelectCategory: (filter: CategoryFilter) => void;
}

export function CategoryDonutChart({
  reports,
  activeFilter,
  onSelectCategory,
}: CategoryDonutChartProps) {
  const total = reports.length;

  const counts = CATEGORIES.map((category) => ({
    category,
    count: reports.filter((r) => r.category === category).length,
    color: CATEGORY_META[category].color,
  })).filter((entry) => entry.count > 0);

  counts.sort((a, b) => b.count - a.count);

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const handleToggle = (category: Category) => {
    onSelectCategory(activeFilter === category ? 'All' : category);
  };

  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-4 shadow-sm sm:p-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
            <PieChart className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">
              Issue Categories
            </h2>
            <p className="text-[11px] text-slate-400">
              Click any slice or legend item to filter
            </p>
          </div>
        </div>
        {activeFilter !== 'All' && (
          <button
            type="button"
            onClick={() => onSelectCategory('All')}
            className="text-[11px] font-semibold text-sky-400 transition hover:text-sky-300"
          >
            Clear
          </button>
        )}
      </div>

      {total === 0 ? (
        <div className="flex h-44 flex-col items-center justify-center text-center">
          <p className="text-xs font-medium text-slate-400">
            No reports yet to visualize
          </p>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-center gap-4">
          <div className="relative h-40 w-40">
            <svg viewBox="0 0 150 150" className="h-full w-full -rotate-90">
              <circle
                cx="75"
                cy="75"
                r={radius}
                fill="none"
                stroke="#1E293B"
                strokeWidth="18"
              />
              {counts.map((entry) => {
                const segmentLength = (entry.count / total) * circumference;
                const dashOffset = -runningOffset;
                runningOffset += segmentLength;
                const isSelected = activeFilter === entry.category;
                const isDimmed = activeFilter !== 'All' && !isSelected;

                return (
                  <circle
                    key={entry.category}
                    cx="75"
                    cy="75"
                    r={radius}
                    fill="none"
                    stroke={entry.color}
                    strokeWidth={isSelected ? 22 : 18}
                    strokeDasharray={`${Math.max(segmentLength - 2, 1)} ${circumference}`}
                    strokeDashoffset={dashOffset}
                    opacity={isDimmed ? 0.3 : 1}
                    className="cursor-pointer transition-all duration-300"
                    onClick={() => handleToggle(entry.category)}
                  />
                );
              })}
            </svg>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-bold tabular-nums text-white">
                {activeFilter === 'All'
                  ? total
                  : reports.filter((r) => r.category === activeFilter).length}
              </span>
              <span className="max-w-[78px] truncate text-[10px] font-medium uppercase tracking-wider text-slate-400">
                {activeFilter === 'All' ? 'Reports' : activeFilter}
              </span>
            </div>
          </div>

          <div className="grid w-full grid-cols-2 gap-1.5">
            {counts.map((entry) => {
              const pct = Math.round((entry.count / total) * 100);
              const isActive = activeFilter === entry.category;
              return (
                <button
                  key={entry.category}
                  type="button"
                  onClick={() => handleToggle(entry.category)}
                  className={`flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-[11px] transition ${
                    isActive
                      ? 'border-sky-400/50 bg-sky-500/15 text-white'
                      : 'border-slate-800/80 bg-slate-950/50 text-slate-300 hover:border-slate-700 hover:bg-slate-800/70'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span className="truncate">{entry.category}</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-slate-400">
                    {entry.count} ({pct}%)
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
