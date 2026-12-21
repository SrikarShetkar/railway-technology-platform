import { AlertCircle, Database, Info, Loader2, RefreshCw } from 'lucide-react';

export function LoadingState({ label = 'Loading railway intelligence...' }) {
  return (
    <div className="panel rounded-lg p-12 flex flex-col items-center justify-center text-center gap-3">
      <Loader2 className="h-8 w-8 text-blue-800 animate-spin" />
      <p className="text-sm text-slate-700">{label}</p>
    </div>
  );
}

export function ErrorState({ message = 'Failed to load data.', onRetry }) {
  return (
    <div className="panel rounded-lg p-8 border border-rose-500/30 flex flex-col items-center text-center gap-4">
      <div className="h-11 w-11 rounded-full bg-rose-500/15 flex items-center justify-center text-rose-800">
        <AlertCircle className="h-6 w-6" />
      </div>
      <div>
        <h3 className="text-base font-semibold text-slate-900">Data unavailable</h3>
        <p className="text-sm text-slate-700 mt-1 max-w-md">{message}</p>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-50 border border-blue-200 px-4 py-2 text-sm font-medium text-blue-800 hover:bg-blue-50 transition"
        >
          <RefreshCw className="h-4 w-4" />
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({ title = 'No matching records', description = 'Try clearing your search or filter criteria.' }) {
  return (
    <div className="panel rounded-lg p-10 flex flex-col items-center text-center gap-3">
      <Database className="h-8 w-8 text-slate-600" />
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="text-sm text-slate-600 max-w-md">{description}</p>
    </div>
  );
}

export function SourceBadge({ label }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-800">
      <Info className="h-3 w-3 text-blue-800" />
      {label}
    </span>
  );
}

export function DemoBanner({ title = 'Simulation environment', children }) {
  return (
    <div className="rounded-md border border-amber-400/35 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm text-amber-800 flex items-start gap-3">
      <AlertCircle className="h-5 w-5 text-amber-800 shrink-0 mt-0.5" />
      <div>
        <span className="font-semibold text-amber-800">{title}: </span>
        <span className="text-amber-800">{children}</span>
      </div>
    </div>
  );
}

