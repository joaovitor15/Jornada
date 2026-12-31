import { Undo2 } from 'lucide-react';

interface ToastNoticeProps {
  message: string;
  onUndo?: () => void;
  undoLabel?: string;
  className?: string;
}

export function ToastNotice({
  message,
  onUndo,
  undoLabel = 'Desfazer',
  className = '',
}: ToastNoticeProps) {
  const hasCustomZ = /\bz-(?:\[[^\]]+\]|\d+|auto)\b/.test(className);
  return (
    <div
      role="status"
      className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md ${hasCustomZ ? '' : 'z-40'} ${className}`.trim()}
    >
      <div className="bg-white border border-slate-300 rounded-xl px-4 py-3 shadow-lg shadow-slate-900/10 flex items-center justify-between gap-3">
        <span className="text-xs sm:text-sm font-medium text-slate-800">
          {message}
        </span>
        {onUndo && (
          <button
            type="button"
            onClick={onUndo}
            className="min-h-[36px] px-3 py-1 rounded-lg text-xs font-semibold text-amber-800 bg-amber-50 border border-amber-300 hover:bg-amber-100 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{undoLabel}</span>
          </button>
        )}
      </div>
    </div>
  );
}
