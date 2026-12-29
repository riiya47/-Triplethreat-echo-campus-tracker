import { useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Database,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { DSATM_LOCATIONS } from '../config/dsatmLocations';
import { type Block } from '../types/echo';
import { categorizeReport } from '../utils/clustering';
import {
  QUICK_REPORT_SUGGESTIONS,
  SAMPLE_REPORT_COUNT,
} from '../data/sampleReports';
import { CATEGORY_META } from './categoryMeta';

interface ReportFormProps {
  onSubmitReport: (block: Block, description: string) => void;
  onLoadSamples: () => void;
  allSamplesLoaded: boolean;
  fullPage?: boolean;
}

export function ReportForm({
  onSubmitReport,
  onLoadSamples,
  allSamplesLoaded,
  fullPage = false,
}: ReportFormProps) {
  const [block, setBlock] = useState<Block>('Block A');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);

  const trimmed = description.trim();
  const preview = useMemo(
    () => (trimmed.length >= 3 ? categorizeReport(trimmed) : null),
    [trimmed]
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = description.trim();

    if (!cleaned) {
      setError('Please enter a brief description of the campus issue.');
      return;
    }

    if (cleaned.length < 5) {
      setError('Add a few more words so ECHO can classify and cluster it accurately.');
      return;
    }

    setError(null);
    onSubmitReport(block, cleaned);
    setDescription('');
  };

  const applySuggestion = (suggestedBlock: Block, text: string) => {
    setBlock(suggestedBlock);
    setDescription(text);
    setError(null);
  };

  const PreviewIcon = preview ? CATEGORY_META[preview.category].icon : null;

  return (
    <div
      className={`rounded-2xl border border-slate-800/90 bg-slate-900/90 p-4 shadow-lg sm:p-5 ${
        fullPage ? 'mx-auto max-w-2xl' : ''
      }`}
    >
      <div className="mb-4 border-b border-slate-800/80 pb-3">
        <h2 className="text-base font-semibold text-white">
          Report an Issue
        </h2>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
          Submit anonymously. Reports sync instantly to the DSATM Live Campus
          Map, Recent Reports table, and hotspot clusters.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Location dropdown (all 8 DSATM zones) */}
        <div>
          <label
            htmlFor={fullPage ? 'echo-block-full' : 'echo-block-inline'}
            className="mb-1.5 block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
          >
            DSATM Campus Location
          </label>
          <select
            id={fullPage ? 'echo-block-full' : 'echo-block-inline'}
            value={block}
            onChange={(e) => setBlock(e.target.value as Block)}
            className="min-h-[42px] w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-medium text-slate-100 transition hover:border-slate-600 focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-500/25"
          >
            {DSATM_LOCATIONS.map((loc) => (
              <option key={loc.id} value={loc.id}>
                {loc.displayName}
              </option>
            ))}
          </select>
        </div>

        {/* Description input */}
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label
              htmlFor={fullPage ? 'echo-desc-full' : 'echo-desc-inline'}
              className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400"
            >
              Issue Description
            </label>
            <span className="text-[11px] tabular-nums text-slate-500">
              {description.length}/280
            </span>
          </div>
          <textarea
            id={fullPage ? 'echo-desc-full' : 'echo-desc-inline'}
            rows={fullPage ? 5 : 3}
            maxLength={280}
            value={description}
            aria-invalid={Boolean(error)}
            onChange={(e) => {
              setDescription(e.target.value);
              if (error) setError(null);
            }}
            placeholder="e.g., ECE lab oscilloscope channel 2 keeps freezing, or pothole near Campus Backroads..."
            className={`w-full resize-none rounded-lg border bg-slate-950 px-3 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 transition focus:outline-none focus:ring-2 ${
              error
                ? 'border-red-400/60 focus:border-red-400 focus:ring-red-500/25'
                : 'border-slate-700 hover:border-slate-600 focus:border-sky-400 focus:ring-sky-500/25'
            }`}
          />

          {error && (
            <p
              role="alert"
              className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-300"
            >
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </p>
          )}

          {/* Live deterministic classification + rule explanation preview */}
          <div className="mt-2 rounded-lg border border-slate-800/80 bg-slate-950/60 px-2.5 py-2">
            {preview && PreviewIcon ? (
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10.5px] font-medium text-slate-400">
                    Auto-category:
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ring-1 ring-inset ${CATEGORY_META[preview.category].chipClass}`}
                  >
                    <PreviewIcon className="h-3 w-3" />
                    {preview.category}
                  </span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                    {preview.matchType}
                  </span>
                </div>
                <p className="text-[11px] leading-snug text-slate-400">
                  {preview.explanation}
                </p>
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                Supports Water, Wi-Fi, Power, Maintenance, Cleanliness, Safety,
                Tech Issues, Lab Issues, and Other.
              </p>
            )}
          </div>
        </div>

        {/* Submit button */}
        <button
          type="submit"
          className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.22)] transition hover:bg-sky-400 active:scale-[0.99]"
        >
          <Send className="h-4 w-4" />
          <span>Submit Report</span>
        </button>

        {/* Quick-fill chips */}
        <div>
          <p className="mb-1.5 flex items-center gap-1 text-[11px] font-medium text-slate-400">
            <Sparkles className="h-3 w-3 text-sky-400" />
            Quick-fill demo scenarios
          </p>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_REPORT_SUGGESTIONS.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => applySuggestion(item.block, item.text)}
                className="rounded-md border border-slate-700/80 bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:border-sky-400/50 hover:bg-sky-500/10 hover:text-sky-200"
              >
                + {item.label}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Secondary loader + privacy note */}
      <div className="mt-4 space-y-2.5 border-t border-slate-800/80 pt-3.5">
        {!allSamplesLoaded && (
          <button
            type="button"
            onClick={onLoadSamples}
            className="inline-flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-sky-400/40 hover:bg-slate-800"
          >
            <Database className="h-3.5 w-3.5 text-sky-400" />
            <span>Load {SAMPLE_REPORT_COUNT} Sample Reports</span>
          </button>
        )}
        <p className="flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-400">
          <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <span>
            No names, emails, phones, or roll numbers are collected. Browser-local
            storage only.
          </span>
        </p>
      </div>
    </div>
  );
}
