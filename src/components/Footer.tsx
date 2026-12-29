import { ShieldCheck } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/70 bg-[#070B16]/80 px-4 py-4 sm:px-6 lg:px-7">
      <div className="flex flex-col items-start justify-between gap-2 text-[11px] text-slate-500 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2">
          <span className="font-semibold text-slate-300">ECHO</span>
          <span>·</span>
          <span>DSATM Bengaluru Campus Issue Clustering &amp; Hotspot Tracker</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <ShieldCheck className="h-3.5 w-3.5 text-sky-400/80" />
          <span>Offline-first · Zero PII collected · Simulated hackathon showcase data</span>
        </div>
      </div>
    </footer>
  );
}
