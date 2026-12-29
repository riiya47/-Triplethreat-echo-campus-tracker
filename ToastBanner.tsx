import { CheckCircle2, Info, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  title: string;
  detail?: string;
  tone: 'success' | 'info';
}

interface ToastBannerProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function ToastBanner({ toast, onDismiss }: ToastBannerProps) {
  if (!toast) return null;

  const isSuccess = toast.tone === 'success';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-fade-in-up flex items-start justify-between gap-3 rounded-xl border px-3.5 py-3 shadow-lg ${
        isSuccess
          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
          : 'border-sky-500/30 bg-slate-900 text-slate-100'
      }`}
    >
      <div className="flex min-w-0 items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold sm:text-[13px]">{toast.title}</p>
          {toast.detail && (
            <p className="mt-0.5 text-xs text-slate-300">{toast.detail}</p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
