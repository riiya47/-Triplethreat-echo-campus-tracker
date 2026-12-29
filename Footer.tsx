import { ShieldCheck } from 'lucide-react';
import { STORAGE_KEY } from '../utils/storage';

export function Footer() {
  return (
    <footer className="mt-8 border-t border-slate-800/80 bg-[#0B1120]/80">
      <div className="flex flex-col gap-2 px-4 py-4 text-[11px] text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-7">
        <div className="flex items-start gap-2 sm:items-center">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400 sm:mt-0" />
          <p>
            <span className="font-semibold text-slate-200">
              Illustrative Demo Data — Not Confirmed Infrastructure Faults.
            </span>{' '}
            Stored locally in this browser (not multi-device synced). Zero PII
            collected.
          </p>
        </div>
        <p className="shrink-0 font-mono text-[10.5px] text-slate-500">
          localStorage: {STORAGE_KEY}
        </p>
      </div>
    </footer>
  );
}
