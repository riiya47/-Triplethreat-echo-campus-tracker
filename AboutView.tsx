import { Cpu, MapPin, ShieldCheck, Sparkles } from 'lucide-react';
import { DSATM_LOCATIONS } from '../config/dsatmLocations';
import { CATEGORIES } from '../types/echo';
import { CATEGORY_META } from './categoryMeta';

export function AboutView() {
  return (
    <div className="space-y-5">
      {/* Intro hero */}
      <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-br from-[#0F1E3A] via-slate-900 to-slate-900 p-5 sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-sky-300 ring-1 ring-inset ring-sky-400/30">
          <Sparkles className="h-3.5 w-3.5" />
          DSATM Bengaluru
        </span>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
          About ECHO Campus Intelligence
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
          ECHO converts individual anonymous student reports into location-aware
          campus hotspots in real time. Designed for reliability on flaky campus
          Wi-Fi, it runs 100% client-side with an offline greenery &amp; road SVG
          campus map of DSATM and deterministic rule-based clustering.
        </p>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <p className="mt-2 text-xs font-semibold text-white">
              Privacy-First &amp; Zero PII
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Never asks for names, emails, phone numbers, or roll numbers. All
              data stays browser-local in <code className="font-mono text-sky-300">localStorage</code>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <MapPin className="h-4 w-4 text-sky-400" />
            <p className="mt-2 text-xs font-semibold text-white">
              Offline Architectural SVG Map
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Zero paid map tokens or external tile dependencies. Map positions
              in <code className="font-mono text-sky-300">dsatmLocations.ts</code> are illustrative demo coordinates.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5">
            <Cpu className="h-4 w-4 text-purple-400" />
            <p className="mt-2 text-xs font-semibold text-white">
              Transparent Rule Engine
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Every cluster displays its matched keywords, match type
              (<code className="font-mono text-sky-300">phrase</code> /{' '}
              <code className="font-mono text-sky-300">keyword</code> /{' '}
              <code className="font-mono text-sky-300">fallback</code>), and why it was flagged.
            </p>
          </div>
        </div>
      </div>

      {/* Category Keyword Engine Reference */}
      <div className="rounded-2xl border border-slate-800/90 bg-slate-900/90 p-5">
        <h3 className="text-sm font-semibold text-white">
          Deterministic 9-Category Classification Rules
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Multi-word phrases (e.g., <code className="font-mono text-slate-300">power supply</code>,{' '}
          <code className="font-mono text-slate-300">exposed wire</code>,{' '}
          <code className="font-mono text-slate-300">ece lab</code>) carry higher
          weight (3 pts) than single keywords (1 pt).
        </p>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;
            return (
              <div
                key={category}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
              >
                <div className="flex items-center gap-2">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border ${meta.iconBgClass}`}
                  >
                    <Icon className={`h-3.5 w-3.5 ${meta.iconColorClass}`} />
                  </div>
                  <p className="text-xs font-semibold text-white">{category}</p>
                </div>
                <p className="mt-2 font-mono text-[10.5px] leading-relaxed text-slate-400">
                  {meta.keywordsHint}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Locations Note */}
      <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5">
        <h3 className="text-sm font-semibold text-amber-200">
          Illustrative Demo Notice &amp; Tracked DSATM Zones ({DSATM_LOCATIONS.length})
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          All sample complaints and map coordinates are simulated for showcase
          purposes — <strong>not confirmed infrastructure faults</strong>. Data
          saved in <code className="font-mono text-amber-300">localStorage</code>{' '}
          is strictly browser-local and does not sync across devices.
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {DSATM_LOCATIONS.map((loc) => (
            <span
              key={loc.id}
              className="rounded-full border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-slate-200"
            >
              {loc.displayName}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
