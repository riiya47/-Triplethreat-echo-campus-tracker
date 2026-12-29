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
      key={toast.id}
      role="status"
      aria-live="polite"
      className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 animate-fade-in-up ${
        isSuccess
          ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
          : 'border-sky-500/35 bg-sky-500/10 text-sky-100'
      }`}
    >
      <div className="flex items-start gap-2.5">
        {isSuccess ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
        ) : (
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
        )}
        <div className="min-w-0">
          <p className="text-xs font-semibold sm:text-sm">{toast.title}</p>
          {toast.detail && (
            <p className="mt-0.5 text-[11px] opacity-85 sm:text-xs">
              {toast.detail}
            </p>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded-md p-1 text-slate-300/80 transition hover:bg-white/10 hover:text-white"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
