import { Flame, List } from 'lucide-react';
import { FILTER_OPTIONS, type CategoryFilter } from '../types/echo';

export type ViewMode = 'table' | 'hotspots';

interface FilterBarProps {
  activeFilter: CategoryFilter;
  onFilterChange: (filter: CategoryFilter) => void;
  countsByFilter: Record<CategoryFilter, number>;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function FilterBar({
  activeFilter,
  onFilterChange,
  countsByFilter,
  viewMode,
  onViewModeChange,
}: FilterBarProps) {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/90 bg-slate-900/90 p-3 shadow-sm sm:p-3.5 xl:flex-row xl:items-center xl:justify-between">
      {/* Category filter pills */}
      <div
        className="flex flex-wrap items-center gap-1.5"
        role="tablist"
        aria-label="Filter reports by category"
      >
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option;
          const count = countsByFilter[option] ?? 0;

          return (
            <button
              key={option}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onFilterChange(option)}
              className={`inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-medium transition ${
                isActive
                  ? 'bg-sky-500 text-slate-950 shadow-[0_0_14px_rgba(56,189,248,0.28)]'
                  : 'bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 hover:text-white'
              }`}
            >
              <span>{option}</span>
              <span
                className={`rounded-full px-1.5 py-px text-[10px] font-bold tabular-nums ${
                  isActive
                    ? 'bg-slate-950/20 text-slate-950'
                    : 'bg-slate-950/60 text-slate-400'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* View toggle */}
      <div
        className="inline-flex shrink-0 self-start rounded-lg border border-slate-700/80 bg-slate-950 p-0.5 xl:self-auto"
        role="group"
        aria-label="Display mode"
      >
        <button
          type="button"
          onClick={() => onViewModeChange('table')}
          className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
            viewMode === 'table'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <List className="h-3.5 w-3.5" />
          <span>Recent Reports</span>
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange('hotspots')}
          className={`inline-flex min-h-[30px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
            viewMode === 'hotspots'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Hotspot Cards</span>
        </button>
      </div>
    </div>
  );
}
