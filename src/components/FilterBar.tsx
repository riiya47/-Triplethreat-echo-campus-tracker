import { Flame, Table2 } from 'lucide-react';
import {
  FILTER_OPTIONS,
  type CategoryFilter,
} from '../types/echo';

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
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-800/80 bg-slate-900/65 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-3.5">
      {/* Category filter chips */}
      <div className="echo-scroll flex flex-1 items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
        {FILTER_OPTIONS.map((option) => {
          const isActive = activeFilter === option;
          const count = countsByFilter[option] ?? 0;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onFilterChange(option)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition ${
                isActive
                  ? 'border-sky-400/50 bg-sky-500/15 text-sky-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
              }`}
            >
              <span>{option}</span>
              <span
                className={`rounded px-1 py-0.2 text-[10px] tabular-nums ${
                  isActive
                    ? 'bg-sky-400/20 text-sky-100'
                    : 'bg-slate-800/90 text-slate-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* View toggle */}
      <div className="flex shrink-0 items-center rounded-lg border border-slate-800 bg-slate-950/70 p-0.5">
        <button
          type="button"
          onClick={() => onViewModeChange('table')}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
            viewMode === 'table'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Table2 className="h-3.5 w-3.5" />
          <span>Reports</span>
        </button>
        <button
          type="button"
          onClick={() => onViewModeChange('hotspots')}
          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold transition ${
            viewMode === 'hotspots'
              ? 'bg-slate-800 text-white shadow-sm'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Flame className="h-3.5 w-3.5" />
          <span>Hotspots</span>
        </button>
      </div>
    </div>
  );
}
