import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';

interface ScreenHeaderProps {
  title: string;
  onVoltar: () => void;
  actions?: ReactNode;
  backLabel?: string;
}

export function ScreenHeader({
  title,
  onVoltar,
  actions,
  backLabel = 'Voltar',
}: ScreenHeaderProps) {
  return (
    <header className="sm:sticky sm:top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 sm:py-0 sm:min-h-16 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onVoltar}
            className="min-h-[40px] px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 active:scale-[0.98] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <h1 className="font-display text-[1.375rem] sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-snug sm:leading-tight truncate">
            {title}
          </h1>
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </header>
  );
}
