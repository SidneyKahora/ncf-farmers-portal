import { Loader2, AlertTriangle, RefreshCw } from 'lucide-react';

export function Spinner({ label = 'Loading…', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 py-24 text-forest-700 ${className}`}>
      <Loader2 className="h-8 w-8 animate-spin text-gold-500" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-3xl border border-red-200 bg-red-50/80 p-8 text-center shadow-soft">
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <p className="text-sm font-medium text-red-800">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          <RefreshCw className="h-4 w-4" /> Try again
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-3xl border border-dashed border-forest-900/15 bg-white/50 p-10 text-center">
      {Icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-100 text-forest-700">
          <Icon className="h-7 w-7" />
        </div>
      )}
      <h3 className="font-display text-xl font-semibold text-forest-900">{title}</h3>
      <p className="text-sm text-forest-900/60">{text}</p>
    </div>
  );
}

const STYLES = {
  Active: { dot: 'bg-emerald-500', ring: 'text-emerald-700 bg-emerald-50 border-emerald-200 shadow-[0_0_18px_rgba(16,185,129,0.35)]', pulse: true },
  Completed: { dot: 'bg-sky-500', ring: 'text-sky-700 bg-sky-50 border-sky-200', pulse: false },
  Terminated: { dot: 'bg-red-500', ring: 'text-red-700 bg-red-50 border-red-200', pulse: false },
  Pending: { dot: 'bg-gold-500', ring: 'text-gold-700 bg-gold-50 border-gold-200 shadow-[0_0_18px_rgba(245,184,58,0.35)]', pulse: true },
  Approved: { dot: 'bg-emerald-500', ring: 'text-emerald-700 bg-emerald-50 border-emerald-200', pulse: false },
  Rejected: { dot: 'bg-red-500', ring: 'text-red-700 bg-red-50 border-red-200', pulse: false },
};

export function StatusBadge({ status }) {
  const s = STYLES[status] || STYLES.Completed;
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${s.ring}`}>
      <span className="relative flex h-2 w-2">
        {s.pulse && <span className={`absolute inline-flex h-full w-full animate-ping-slow rounded-full ${s.dot} opacity-70`} />}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${s.dot}`} />
      </span>
      {status}
    </span>
  );
}
