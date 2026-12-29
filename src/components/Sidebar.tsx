import {
  Activity,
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

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  description: string;
  icon: typeof LayoutDashboard;
}> = [
  {
    id: 'dashboard',
    label: 'Command Center',
    description: 'Live map & triage',
    icon: LayoutDashboard,
  },
  {
    id: 'report',
    label: 'Report an Issue',
    description: 'Log campus report',
    icon: PlusCircle,
  },
  {
    id: 'about',
    label: 'About & Rules',
    description: 'Clustering & privacy',
    icon: Info,
  },
];

export function EchoRadarLogo({ size = 38 }: { size?: number }) {
  return (
    <div
      className="relative flex shrink-0 items-center justify-center rounded-xl border border-cyan-400/40 bg-cyan-500/10 shadow-[0_0_24px_rgba(34,211,238,0.28)]"
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 36 36"
        className="h-[82%] w-[82%]"
        aria-hidden="true"
      >
        <circle
          cx="18"
          cy="18"
          r="14"
          fill="none"
          stroke="#22D3EE"
          strokeOpacity="0.32"
          strokeWidth="1.6"
          strokeDasharray="5 3.5"
        />
        <circle
          cx="18"
          cy="18"
          r="9"
          fill="none"
          stroke="#38BDF8"
          strokeOpacity="0.82"
          strokeWidth="2"
        />
        {/* Signal sweep arc */}
        <path
          d="M 18 18 L 28 10"
          stroke="#67E8F9"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle
          cx="18"
          cy="18"
          r="3.8"
          fill="#22D3EE"
          className="drop-shadow-[0_0_6px_rgba(34,211,238,0.95)]"
        />
      </svg>
    </div>
  );
}

export function Sidebar({
  activeTab,
  onSelectTab,
  totalReports,
  activeHotspotCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const handleSelect = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderContent = () => (
    <div className="flex h-full flex-col border-r border-slate-800/80 bg-[#090E1C]/95 backdrop-blur-xl">
      {/* Brand header */}
      <div className="flex items-start justify-between gap-2 border-b border-slate-800/70 px-4 py-4">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex min-w-0 items-center gap-3 text-left"
        >
          <EchoRadarLogo size={38} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold tracking-[0.2em] text-white">
                ECHO
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.95)]" />
            </div>
            <p className="mt-0.5 text-[8.5px] font-semibold uppercase leading-tight tracking-[0.09em] text-cyan-300/85">
              CAMPUS ISSUE CLUSTERING &amp; HOTSPOT TRACKER | DSATM
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 space-y-1.5 px-3 py-5">
        <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
          Operations
        </p>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                isActive
                  ? 'border border-cyan-500/30 bg-cyan-500/12 text-white shadow-[0_0_20px_rgba(34,211,238,0.09)]'
                  : 'border border-transparent text-slate-400 hover:bg-slate-800/70 hover:text-slate-100'
              }`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                  isActive
                    ? 'bg-cyan-500/20 text-cyan-300'
                    : 'bg-slate-800/70 text-slate-400 group-hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold">
                    {item.label}
                  </span>
                  {item.id === 'dashboard' && activeHotspotCount > 0 && (
                    <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-rose-300">
                      {activeHotspotCount}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-slate-500">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom live status card */}
      <div className="border-t border-slate-800/70 p-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.75)]" />
              Offline-First Active
            </span>
            <Activity className="h-3.5 w-3.5 text-slate-500" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-lg bg-slate-950/60 px-2 py-1.5">
              <div className="text-sm font-bold tabular-nums text-white">
                {totalReports}
              </div>
              <div className="text-[10px] text-slate-500">Reports</div>
            </div>
            <div className="rounded-lg bg-slate-950/60 px-2 py-1.5">
              <div className="text-sm font-bold tabular-nums text-rose-300">
                {activeHotspotCount}
              </div>
              <div className="text-[10px] text-slate-500">Hotspots</div>
            </div>
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-[10px] text-slate-500">
            <ShieldCheck className="h-3 w-3 shrink-0 text-cyan-400/80" />
            <span>Zero PII · Local browser storage</span>
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        {renderContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-slate-950/75 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative h-full w-64 max-w-[82vw] animate-slide-in-right">
            {renderContent()}
          </aside>
        </div>
      )}
    </>
  );
}
