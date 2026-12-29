import {
  Cpu,
  Database,
  Flame,
  Lock,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import { CATEGORY_META, CATEGORIES, DSATM_BLOCKS } from '../types/echo';

const RULE_SUMMARIES: Record<string, string> = {
  Water: 'water, tap, pressure, washroom, leak, dry, drink, cooler, purifier',
  'Wi-Fi': 'wifi, wi-fi, internet, network, slow, disconnect, router, lan',
  Power: 'power, light, electricity, fan, cut, outage, voltage, ups',
  Maintenance: 'lift, elevator, door, bench, ac, broken, chair, ceiling',
  Cleanliness: 'clean, dirty, garbage, dustbin, smell, hygiene, waste',
  Safety: 'safety, hazard, unsafe, fire, smoke, spark, shock, cctv',
  Labs: 'lab, oscilloscope, soldering, microscope, equipment, server',
  Tech: 'projector, hdmi, mic, speaker, smartboard, printer, portal',
  Other: 'Fallback bucket for general items pending manual review',
};

export function AboutView() {
  return (
    <div className="mx-auto max-w-4xl space-y-5 py-2">
      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-5 sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-sky-300">
          <Sparkles className="h-3 w-3" />
          ECHO · DSATM Bengaluru
        </span>
        <h2 className="mt-3 text-xl font-bold tracking-tight text-white">
          Offline-First Campus Issue Clustering &amp; Hotspot Tracker
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          ECHO converts anonymous campus facility complaints into actionable
          location-by-category hotspots with zero backend server, zero auth wall,
          and zero external database requirement—keeping triage responsive even
          on flaky campus Wi-Fi.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <Flame className="h-5 w-5 text-orange-400" />
            <h3 className="mt-2.5 text-sm font-semibold text-white">
              Hotspot Threshold
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              2+ linked reports in the same DSATM zone and category become a{' '}
              <strong className="text-orange-300">High</strong> hotspot; 3+
              reports escalate to{' '}
              <strong className="text-rose-300">Critical</strong>.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <ShieldAlert className="h-5 w-5 text-rose-400" />
            <h3 className="mt-2.5 text-sm font-semibold text-white">
              Safety Escalation
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              Reports mentioning hazards (spark, live wire, fire, smoke, gas
              leak, slippery stairs) are flagged{' '}
              <strong className="text-rose-300">Critical</strong> immediately on
              the first report.
            </p>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4">
            <Lock className="h-5 w-5 text-emerald-400" />
            <h3 className="mt-2.5 text-sm font-semibold text-white">
              Privacy by Design
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              No names, emails, or roll numbers are collected. State persists
              strictly in browser <code className="text-sky-300">localStorage</code>{' '}
              under <code className="text-sky-300">echo_dsatm_reports_v1</code>.
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Cpu className="h-4 w-4 text-sky-400" />
          <h3 className="text-base font-semibold text-white">
            Deterministic Clustering Rules (9 Categories)
          </h3>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const meta = CATEGORY_META[category];
            return (
              <div
                key={category}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"
              >
                <span
                  className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-semibold ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
                >
                  {category}
                </span>
                <p className="mt-2 text-[11px] leading-relaxed text-slate-400">
                  {RULE_SUMMARIES[category]}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800/80 bg-slate-900/65 p-5 sm:p-6">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-indigo-400" />
          <h3 className="text-base font-semibold text-white">
            Mapped DSATM Zones ({DSATM_BLOCKS.length})
          </h3>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {DSATM_BLOCKS.map((zone) => (
            <span
              key={zone}
              className="rounded-lg border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 text-xs text-slate-300"
            >
              {zone}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
