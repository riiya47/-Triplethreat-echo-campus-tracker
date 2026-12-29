import {
  Info,
  LayoutDashboard,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { NavTab } from '../types/echo';

interface SidebarProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  totalReports: number;
  activeHotspotCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: ReadonlyArray<{
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
  description: string;
}> = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
    description: 'Live map & hotspots',
  },
  {
    id: 'report',
    label: 'Report an Issue',
    icon: PlusCircle,
    description: 'Anonymous submission',
  },
  {
    id: 'about',
    label: 'About',
    icon: Info,
    description: 'Rules & architecture',
  },
];

function SidebarContent({
  activeTab,
  onSelectTab,
  totalReports,
  activeHotspotCount,
  onCloseMobile,
}: Omit<SidebarProps, 'mobileOpen'>) {
  return (
    <div className="flex h-full flex-col justify-between bg-[#0B1120] border-r border-slate-800/80">
      <div>
        {/* Brand header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 px-4 py-4">
          <button
            type="button"
            onClick={() => {
              onSelectTab('dashboard');
              onCloseMobile();
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 ring-1 ring-inset ring-sky-400/35 shadow-[0_0_16px_rgba(56,189,248,0.18)]">
              <svg viewBox="0 0 32 32" className="h-6 w-6" aria-hidden="true">
                <circle
                  cx="16"
                  cy="16"
                  r="11.5"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.5"
                  strokeOpacity="0.45"
                  strokeDasharray="4 3"
                />
                <circle
                  cx="16"
                  cy="16"
                  r="7"
                  fill="none"
                  stroke="#38BDF8"
                  strokeWidth="1.8"
                  strokeOpacity="0.9"
                />
                <circle cx="16" cy="16" r="3" fill="#EF4444" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-base font-bold tracking-tight text-white">
                ECHO
              </p>
              <p className="truncate text-[10.5px] font-medium uppercase tracking-wider text-sky-400/90">
                DSATM Bengaluru
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Navigation links */}
        <nav className="space-y-1 p-3" aria-label="Primary navigation">
          <p className="px-3 pb-1.5 pt-2 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
            Command Center
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  onCloseMobile();
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  isActive
                    ? 'bg-sky-500/15 text-sky-200 ring-1 ring-inset ring-sky-400/30 shadow-[0_0_20px_rgba(56,189,248,0.08)]'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
                }`}
              >
                <Icon
                  className={`h-4 w-4 shrink-0 transition ${
                    isActive
                      ? 'text-sky-400'
                      : 'text-slate-500 group-hover:text-slate-300'
                  }`}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium leading-none">
                    {item.label}
                  </p>
                  <p
                    className={`mt-1 truncate text-[11px] ${
                      isActive ? 'text-sky-300/70' : 'text-slate-500'
                    }`}
                  >
                    {item.description}
                  </p>
                </div>
                {item.id === 'dashboard' && activeHotspotCount > 0 && (
                  <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500/20 px-1.5 text-[10.5px] font-semibold tabular-nums text-red-300 ring-1 ring-inset ring-red-400/35">
                    {activeHotspotCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Compact live telemetry pill */}
        <div className="mx-3 mt-2 rounded-xl border border-slate-800/80 bg-slate-900/70 p-3">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-medium text-slate-400">Stored Records</span>
            <span className="font-mono font-semibold tabular-nums text-slate-200">
              {totalReports}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-400">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            <span>Offline-ready engine</span>
          </div>
        </div>
      </div>

      {/* Compact footer note */}
      <div className="border-t border-slate-800/80 p-3.5">
        <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-3 text-[11px] leading-relaxed text-slate-400">
          <p className="flex items-center gap-1.5 font-semibold text-slate-200">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
            <span>Browser-Local Demo</span>
          </p>
          <p className="mt-1 text-[10.5px] text-slate-400">
            Saved in <code className="font-mono text-sky-300/90">localStorage</code>{' '}
            (not multi-device synced). Zero PII stored.
          </p>
          <p className="mt-1.5 text-[10px] text-slate-500">
            DSATM Bengaluru
          </p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  return (
    <>
      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-60">
        <SidebarContent {...props} />
      </aside>

      {/* Mobile slide-over drawer */}
      {props.mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={props.onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-64 max-w-[82vw]">
            <SidebarContent {...props} />
          </div>
        </div>
      )}
    </>
  );
}
