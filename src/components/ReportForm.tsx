import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Database,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CATEGORY_META,
  DSATM_BLOCKS,
  type Block,
} from '../types/echo';
import { categorizeReport, hasSafetyEscalation } from '../utils/clustering';

interface ReportFormProps {
  fullPage?: boolean;
  onSubmitReport: (block: Block, description: string) => void;
  onLoadSamples: () => void;
  allSamplesLoaded: boolean;
}

const QUICK_EXAMPLES: Array<{ block: Block; text: string }> = [
  {
    block: 'B Block',
    text: 'Wi-Fi keeps disconnecting during lab hours on 3rd floor.',
  },
  {
    block: 'Boys Hostel 1 & Girls Hostel',
    text: 'Water cooler near Wing A has very low pressure.',
  },
  {
    block: 'C Block',
    text: 'Exposed wire near corridor switch panel showing spark.',
  },
];

export function ReportForm({
  fullPage = false,
  onSubmitReport,
  onLoadSamples,
  allSamplesLoaded,
}: ReportFormProps) {
  const [block, setBlock] = useState<Block>(DSATM_BLOCKS[1]);
  const [description, setDescription] = useState('');

  const preview = useMemo(() => {
    const trimmed = description.trim();
    if (!trimmed) return null;
    const result = categorizeReport(trimmed);
    const safety = hasSafetyEscalation(
      result.category,
      result.matchedKeywords,
      [trimmed]
    );
    return { ...result, safety };
  }, [description]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const cleaned = description.trim();
    if (!cleaned) return;
    onSubmitReport(block, cleaned);
    setDescription('');
  };

  return (
    <div
      className={`rounded-2xl border border-slate-800/80 bg-slate-900/65 p-4 shadow-sm sm:p-5 ${
        fullPage ? 'mx-auto max-w-2xl' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-white sm:text-base">
            {fullPage ? 'Log an Anonymous Campus Issue' : 'Quick Issue Report'}
          </h2>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Zero login · Auto-clustered by zone &amp; deterministic keyword rules
          </p>
        </div>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
          <ShieldCheck className="h-3 w-3" />
          Anonymous
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
        <div>
          <label
            htmlFor={fullPage ? 'full-report-block' : 'quick-report-block'}
            className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400"
          >
            DSATM Campus Zone
          </label>
          <select
            id={fullPage ? 'full-report-block' : 'quick-report-block'}
            value={block}
            onChange={(e) => setBlock(e.target.value as Block)}
            className="mt-1.5 w-full rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 outline-none transition focus:border-sky-400 sm:text-sm"
          >
            {DSATM_BLOCKS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={fullPage ? 'full-report-desc' : 'quick-report-desc'}
            className="block text-[11px] font-semibold uppercase tracking-[0.1em] text-slate-400"
          >
            Describe the Issue
          </label>
          <textarea
            id={fullPage ? 'full-report-desc' : 'quick-report-desc'}
            rows={fullPage ? 4 : 3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g., Drinking water tap leaking on 2nd floor washroom..."
            className="mt-1.5 w-full resize-none rounded-xl border border-slate-700/80 bg-slate-950 px-3 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-sky-400 sm:text-sm"
          />
        </div>

        {/* Live deterministic classification preview */}
        {preview && (
          <div className="rounded-xl border border-slate-800 bg-slate-950/75 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                Live Auto-Classification
              </span>
              <div className="flex items-center gap-1.5">
                <span
                  className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${CATEGORY_META[preview.category].bgClass} ${CATEGORY_META[preview.category].textClass} ${CATEGORY_META[preview.category].borderClass}`}
                >
                  {preview.category}
                </span>
                {preview.safety && (
                  <span className="inline-flex items-center gap-1 rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-200">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    Critical
                  </span>
                )}
              </div>
            </div>
            <p className="mt-1.5 text-[11px] text-slate-400">
              {preview.explanation}
            </p>
          </div>
        )}

        {/* Quick example chips */}
        {fullPage && (
          <div className="space-y-1.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-500">
              Try a sample scenario
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_EXAMPLES.map((example) => (
                <button
                  key={example.text}
                  type="button"
                  onClick={() => {
                    setBlock(example.block);
                    setDescription(example.text);
                  }}
                  className="rounded-lg border border-slate-800 bg-slate-950/70 px-2.5 py-1.5 text-left text-[11px] text-slate-300 transition hover:border-sky-500/40 hover:text-sky-200"
                >
                  {example.text}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={!description.trim()}
            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.18)] transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Submit Issue</span>
          </button>

          {!allSamplesLoaded && (
            <button
              type="button"
              onClick={onLoadSamples}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-800 hover:text-white"
            >
              <Database className="h-3.5 w-3.5" />
              <span>Demo Data</span>
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
