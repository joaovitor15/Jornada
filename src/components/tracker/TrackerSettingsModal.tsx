import { useEffect } from 'react';
import { Download, Upload, X } from 'lucide-react';

interface TrackerSettingsModalProps {
  open: boolean;
  hideMaxed: boolean;
  onClose: () => void;
  onToggleHideMaxed: () => void;
  onExport: () => void;
  onOpenImport: () => void;
}

export function TrackerSettingsModal({
  open,
  hideMaxed,
  onClose,
  onToggleHideMaxed,
  onExport,
  onOpenImport,
}: TrackerSettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Configurações do tracker"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            Configurações
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-3 bg-slate-50">
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-2xs">
            <button
              type="button"
              role="switch"
              aria-checked={hideMaxed}
              onClick={onToggleHideMaxed}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <span className="text-sm font-semibold text-slate-900">
                Ocultar maximizados
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  hideMaxed ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    hideMaxed ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-2xs">
            <div className="text-xs font-semibold text-slate-600">
              Backup dos dados
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onExport();
                  onClose();
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Exportar</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenImport();
                }}
                className="min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition-colors cursor-pointer"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Importar</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
